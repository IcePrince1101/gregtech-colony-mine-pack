// Проверка рецептов после загрузки. Откат: удалить этот файл.
// Пустой ингредиент или пустой результат ванильного/модового крафта — ошибка.
// В CI config/gregtech_colony.json ставит recipe_audit_stop, и сервер останавливается.

ServerEvents.loaded(function (event) {
  let fails = []
  let notes = []
  let outputs = {}
  let singles = {}
  let singleCount = 0
  let vanillaHits = 0
  let server = event.server
  let access = null
  try {
    access = server.registryAccess()
  } catch (error) {
    access = null
  }

  let recipes = []
  try {
    recipes = server.getRecipeManager().getRecipes()
  } catch (error) {
    console.error('GTC_AUDIT_FAIL recipe manager: ' + error)
    return
  }

  function vanillaCraft(recipe) {
    let name = ''
    try { name = '' + recipe.getClass().getName() } catch (error) { return false }
    return name.indexOf('ShapedRecipe') >= 0 || name.indexOf('ShapelessRecipe') >= 0
  }

  function at(value, index) {
    try {
      if (typeof value.get === 'function') return value.get(index)
    } catch (error) {
      // fall through to array index
    }
    return value[index]
  }

  function collectionSize(value) {
    if (!value) return 0
    try {
      if (typeof value.size === 'function') {
        let sized = value.size()
        if (typeof sized === 'number') return sized
      }
    } catch (error) {
      // arrays have no size()
    }
    try {
      if (typeof value.length === 'number') return value.length
    } catch (error2) {
      return 0
    }
    return 0
  }

  function stacksOf(ingredient) {
    try {
      return ingredient.getItems()
    } catch (error) {
      return null
    }
  }

  let itemRegistry = null
  try {
    itemRegistry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM
  } catch (error) {
    itemRegistry = null
  }

  function stackId(stack) {
    try {
      if (stack.kjs$getId) return '' + stack.kjs$getId()
    } catch (error) {
      // try the registry next
    }
    try {
      if (itemRegistry && stack.getItem) return '' + itemRegistry.getKey(stack.getItem())
    } catch (error2) {
      return ''
    }
    return ''
  }

  let size = collectionSize(recipes)

  for (let i = 0; i < size; i++) {
    let recipe = at(recipes, i)
    let id = ''
    try { id = '' + recipe.getId() } catch (error) { id = 'recipe#' + i }
    let ingredients = null
    try { ingredients = recipe.getIngredients() } catch (error) { ingredients = null }
    if (vanillaCraft(recipe)) vanillaHits = vanillaHits + 1
    if (ingredients) {
      let n = collectionSize(ingredients)
      for (let j = 0; j < n; j++) {
        let ingredient = at(ingredients, j)
        let stacks = stacksOf(ingredient)
        if (!stacks) continue
        let count = collectionSize(stacks)
        if (count === 0) {
          fails.push('empty ingredient in ' + id)
        } else if (count === 1 && vanillaCraft(recipe)) {
          let only = stackId(at(stacks, 0))
          if (only && only.indexOf(':') > 0) {
            singles[only] = true
            singleCount = singleCount + 1
          }
        }
      }
    }
    if (vanillaCraft(recipe) && access) {
      try {
        let result = recipe.getResultItem(access)
        if (!result || result.isEmpty()) {
          fails.push('empty result in ' + id)
        } else {
          outputs[stackId(result)] = true
        }
      } catch (error) {
        notes.push('result unreadable ' + id)
      }
    }
  }

  let watchedNs = {
    create: true,
    ae2: true,
    ae2wtlib: true,
    thermal: true,
    buildcraftcore: true,
    buildcraftfactory: true,
    buildcraftbuilders: true,
    forestry: true,
    occultism: true
  }
  for (let itemId in singles) {
    if (outputs[itemId]) continue
    let ns = itemId.split(':')[0]
    if (!watchedNs[ns]) continue
    notes.push('no crafting recipe for ' + itemId)
  }

  let chain = {
    'gregtech_colony:vacuum_tube_hand': false,
    'gtceu:alloy_smelter/glass_tube_steam': false,
    'gtceu:shaped/basic_circuit_board': false,
    'gtceu:shaped/electronic_circuit_lv': false,
    'gregtech_colony:speed_rune_altar': false,
    'gregtech_colony:colony_glassblower': false,
    'gregtech_colony:colony_crusher': false,
    'gregtech_colony:colony_mechanic': false,
    'gtceu:alloy_smelter/brass_ingot': false,
    'gtceu:electrolyzer/bauxite_electrolysis': false,
    'gtceu:electric_blast_furnace/blast_aluminium': false,
    'gtceu:electric_blast_furnace/blast_aluminium_gas': false,
    'gtceu:electric_blast_furnace/blast_stainless_steel': false,
    'gtceu:electric_blast_furnace/blast_stainless_steel_gas': false,
    'gtceu:electric_blast_furnace/blast_nichrome': false,
    'gtceu:electric_blast_furnace/blast_nichrome_gas': false,
    'gtceu:electric_blast_furnace/blast_tungsten': false,
    'gtceu:electric_blast_furnace/blast_tungsten_gas': false,
    'gtceu:electric_blast_furnace/tungsten_steel': false,
    'gtceu:cutter/cut_pic': false,
    'gtceu:electric_blast_furnace/blast_iridium': false,
    'gtceu:electric_blast_furnace/blast_iridium_gas': false,
    'gtceu:chemical_reactor/hpic_wafer': false,
    'gtceu:cutter/cut_hpic': false,
    'gtceu:assembler/voltage_coil_iv': false,
    'gtceu:assembler/energy_hatch_iv': false,
    'gtceu:electric_blast_furnace/blast_osmium': false,
    'gtceu:electric_blast_furnace/blast_osmium_gas': false,
    'gtceu:electric_blast_furnace/blast_osmiridium': false,
    'gtceu:electric_blast_furnace/blast_osmiridium_gas': false,
    'gtceu:assembler/voltage_coil_luv': false,
    'gtceu:assembly_line/energy_hatch_luv': false,
    'gtceu:assembly_line/fusion_reactor_mk1': false,
    'gtceu:fusion_reactor/arsenic_and_ruthenium_to_darmstadtium_plasma': false,
    'gtceu:extractor/tin_alloy_fluid': false
  }
  let voltageCap = {
    'gtceu:electrolyzer/bauxite_electrolysis': 32,
    'gtceu:electric_blast_furnace/blast_aluminium': 64,
    'gtceu:electric_blast_furnace/blast_aluminium_gas': 64,
    'gtceu:electric_blast_furnace/blast_stainless_steel': 120,
    'gtceu:electric_blast_furnace/blast_stainless_steel_gas': 120,
    'gtceu:electric_blast_furnace/blast_nichrome': 480,
    'gtceu:electric_blast_furnace/blast_nichrome_gas': 480,
    'gtceu:electric_blast_furnace/blast_tungsten': 480,
    'gtceu:electric_blast_furnace/blast_tungsten_gas': 480,
    'gtceu:electric_blast_furnace/tungsten_steel': 480,
    'gtceu:cutter/cut_pic': 480,
    'gtceu:electric_blast_furnace/blast_iridium': 1920,
    'gtceu:electric_blast_furnace/blast_iridium_gas': 1920,
    'gtceu:chemical_reactor/hpic_wafer': 1920,
    'gtceu:cutter/cut_hpic': 1920,
    'gtceu:assembler/voltage_coil_iv': 1920,
    'gtceu:assembler/energy_hatch_iv': 1920,
    'gtceu:electric_blast_furnace/blast_osmium': 7680,
    'gtceu:electric_blast_furnace/blast_osmium_gas': 7680,
    'gtceu:electric_blast_furnace/blast_osmiridium': 7680,
    'gtceu:electric_blast_furnace/blast_osmiridium_gas': 7680,
    'gtceu:assembler/voltage_coil_luv': 7680,
    'gtceu:assembly_line/energy_hatch_luv': 7680,
    'gtceu:assembly_line/fusion_reactor_mk1': 30720,
    'gtceu:extractor/tin_alloy_fluid': 32,
    'gtceu:alloy_smelter/brass_ingot': 32
  }
  function recipeVoltage(recipe) {
    let text = ''
    try { text = '' + recipe.inputEUt } catch (error) { return -1 }
    let key = 'voltage='
    let atPos = text.indexOf(key)
    if (atPos < 0) return -1
    let num = ''
    for (let i = atPos + key.length; i < text.length; i++) {
      let ch = text.charAt(i)
      if (ch < '0' || ch > '9') break
      num += ch
    }
    if (!num) return -1
    return parseInt(num, 10)
  }
  for (let i = 0; i < size; i++) {
    let recipe = at(recipes, i)
    let chainId = ''
    try { chainId = '' + recipe.getId() } catch (error) { chainId = '' }
    if (chainId && chain[chainId] === false) chain[chainId] = true
    if (chainId && voltageCap[chainId]) {
      let voltage = recipeVoltage(recipe)
      if (voltage < 0 || voltage > voltageCap[chainId]) {
        fails.push('lv voltage ' + chainId + ' is ' + voltage + ', cap ' + voltageCap[chainId])
      }
    }
  }
  for (let chainId in chain) {
    if (!chain[chainId]) fails.push('chain recipe missing ' + chainId)
  }

  let questItems = [
    'gtceu:lv_machine_casing',
    'gtceu:lv_machine_hull',
    'gtceu:lv_polarizer',
    'gtceu:magnetic_iron_rod',
    'gtceu:lv_electric_motor',
    'gtceu:lv_steam_turbine',
    'gtceu:lv_alloy_smelter',
    'gtceu:lv_wiremill',
    'gtceu:lv_electric_piston',
    'gtceu:lv_electric_pump',
    'gtceu:lv_conveyor_module',
    'gtceu:lv_robot_arm',
    'gtceu:lv_assembler',
    'gtceu:lv_extractor',
    'gtceu:cupronickel_ingot',
    'gtceu:cupronickel_double_wire',
    'gtceu:invar_ingot',
    'gtceu:heatproof_machine_casing',
    'gtceu:tin_alloy_ingot',
    'gtceu:cupronickel_coil_block',
    'gtceu:lv_voltage_coil',
    'gtceu:lv_energy_input_hatch',
    'gtceu:lv_input_bus',
    'gtceu:lv_output_bus',
    'gtceu:lv_muffler_hatch',
    'gtceu:maintenance_hatch',
    'gtceu:lv_electrolyzer',
    'gtceu:bauxite_dust',
    'gtceu:aluminium_dust',
    'gtceu:rutile_dust',
    'gtceu:zinc_dust',
    'gtceu:electric_blast_furnace',
    'gtceu:aluminium_ingot',
    'gtceu:lv_chemical_reactor',
    'gtceu:lv_centrifuge',
    'gtceu:prospector.lv',
    'gtceu:lv_battery_hull',
    'gtceu:lv_combustion',
    'gtceu:lv_bender',
    'gtceu:lv_cutter',
    'gtceu:lv_1a_energy_converter',
    'create:brass_ingot',
    'create:brass_casing',
    'create:mechanical_crafter',
    'create:precision_mechanism',
    'createaddition:alternator',
    'bloodmagic:blankslate',
    'bloodmagic:weakbloodorb',
    'bloodmagic:blankrune',
    'bloodmagic:speedrune',
    'bloodmagic:reinforcedslate',
    'thermal:dynamo_stirling',
    'thermal:dynamo_compression',
    'thermal:dynamo_magmatic',
    'buildcraftsilicon:laser',
    'buildcraftsilicon:assembly_table',
    'waystones:warp_stone',
    'waystones:waystone',
    'sophisticatedbackpacks:backpack',
    'minecolonies:blockhutuniversity',
    'minecolonies:blockhutglassblower',
    'minecolonies:blockhutcrusher',
    'minecolonies:blockhutmechanic',
    'gtceu:lp_steam_solid_boiler',
    'gtceu:lp_steam_liquid_boiler',
    'gtceu:lp_steam_solar_boiler',
    'gtceu:hp_steam_solid_boiler',
    'gtceu:bronze_large_boiler',
    'gtceu:lv_gas_turbine',
    'gtceu:lv_battery_buffer_4x',
    'create:water_wheel',
    'create:large_water_wheel',
    'create:windmill_bearing',
    'create:steam_engine',
    'buildcraftcore:engine_redstone',
    'buildcraftenergy:engine_stone',
    'buildcraftenergy:engine_iron',
    'thermal:dynamo_numismatic',
    'thermal:dynamo_lapidary',
    'thermal:dynamo_disenchantment',
    'thermal:dynamo_gourmand',
    'botania:endoflame',
    'botania:hydroangeas',
    'botania:thermalily',
    'botania:gourmaryllis',
    'botania:mana_pool',
    'botania:mana_spreader',
    'botania:mana_tablet',
    'bloodmagic:sacrificialdagger',
    'bloodmagic:selfsacrificerune',
    'ars_nouveau:source_jar',
    'ars_nouveau:agronomic_sourcelink',
    'malum:spirit_altar',
    'malum:spirit_crucible',
    'occultism:spirit_fire',
    'forbidden_arcanus:arcane_crystal',
    'gtceu:mv_machine_hull',
    'gtceu:frostproof_machine_casing',
    'gtceu:mv_electric_motor',
    'gtceu:phenolic_circuit_board',
    'gtceu:diode',
    'gtceu:good_electronic_circuit',
    'gtceu:copper_single_cable',
    'gtceu:mv_steam_turbine',
    'gtceu:mv_voltage_coil',
    'gtceu:ulpic_chip',
    'gtceu:mv_energy_input_hatch',
    'create:mechanical_pump',
    'ars_nouveau:water_essence',
    'gtceu:vacuum_freezer',
    'gtceu:mv_electric_piston',
    'gtceu:mv_robot_arm',
    'gtceu:mv_assembler',
    'ae2:certus_quartz_crystal',
    'ae2:charger',
    'ae2:inscriber',
    'ae2:energy_acceptor',
    'ae2:controller',
    'forestry:apiary',
    'gendustry:mutatron',
    'thermal:machine_insolator',
    'thermal:machine_brewer',
    'thermal:machine_crafter',
    'gtceu:stainless_steel_ingot',
    'gtceu:polyethylene_plate',
    'gtceu:gold_single_cable',
    'gtceu:hv_machine_hull',
    'gtceu:hv_electric_motor',
    'gtceu:hv_electric_pump',
    'gtceu:advanced_integrated_circuit',
    'gtceu:hv_steam_turbine',
    'forbidden_arcanus:deorum_ingot',
    'create:encased_fan',
    'gtceu:filter_casing',
    'gtceu:cleanroom',
    'gtceu:hv_voltage_coil',
    'gtceu:lpic_chip',
    'gtceu:hv_energy_input_hatch',
    'gtceu:kanthal_ingot',
    'gtceu:kanthal_coil_block',
    'gtceu:hv_conveyor_module',
    'gtceu:hv_robot_arm',
    'ae2:cell_component_16k',
    'ae2:crafting_unit',
    'ae2:molecular_assembler',
    'bloodmagic:masterbloodorb',
    'twilightforest:liveroot',
    'gtceu:titanium_ingot',
    'gtceu:nichrome_ingot',
    'gtceu:nichrome_coil_block',
    'gtceu:aluminium_single_cable',
    'gtceu:ev_machine_hull',
    'gtceu:ev_electric_motor',
    'gtceu:micro_processor_computer',
    'occultism:iesnium_dust',
    'gtceu:tungsten_ingot',
    'gtceu:tungsten_steel_ingot',
    'gtceu:mpic_chip',
    'gtceu:platinum_single_cable',
    'gtceu:ev_transformer_1a',
    'gtceu:ev_voltage_coil',
    'gtceu:ev_energy_input_hatch',
    'gtceu:ev_electric_pump',
    'botania:terra_plate',
    'botania:alfheim_portal',
    'gtceu:phosphorus_wafer',
    'ae2:quantum_link',
    'aether:ambrosium_shard',
    'gtceu:polytetrafluoroethylene_plate',
    'gtceu:iv_machine_hull',
    'gtceu:micro_processor_mainframe',
    'gtceu:iv_electric_motor',
    'gtceu:rtm_alloy_ingot',
    'gtceu:rtm_alloy_coil_block',
    'gtceu:iridium_ingot',
    'gtceu:quantum_star',
    'gtceu:iv_sensor',
    'gtceu:iv_emitter',
    'gtceu:hpic_chip',
    'gtceu:assembly_line_grating',
    'gtceu:assembly_line_unit',
    'botania:life_essence',
    'gtceu:assembly_line',
    'gtceu:iv_voltage_coil',
    'gtceu:iv_energy_input_hatch',
    'gtceu:iv_field_generator',
    'endrem:witch_eye',
    'cataclysm:monstrous_horn',
    'cataclysm:ignitium_ingot',
    'gtceu:rhodium_plated_palladium_ingot',
    'gtceu:niobium_titanium_ingot',
    'gtceu:niobium_titanium_single_cable',
    'gtceu:nano_processor_mainframe',
    'gtceu:hssg_coil_block',
    'gtceu:osmium_ingot',
    'gtceu:osmiridium_ingot',
    'gtceu:luv_voltage_coil',
    'gtceu:luv_machine_hull',
    'gtceu:luv_electric_motor',
    'gtceu:luv_energy_input_hatch',
    'gtceu:naquadah_ingot',
    'gtceu:naquadah_coil_block',
    'gtceu:trinium_ingot',
    'gtceu:naquadah_alloy_ingot',
    'gtceu:vanadium_gallium_ingot',
    'gtceu:vanadium_gallium_single_cable',
    'gtceu:polybenzimidazole_plate',
    'gtceu:quantum_processor_mainframe',
    'gtceu:zpm_machine_hull',
    'gtceu:europium_ingot',
    'gtceu:yttrium_barium_cuprate_ingot',
    'gtceu:uv_machine_hull',
    'gtceu:uhpic_chip',
    'gtceu:indium_tin_barium_titanium_cuprate_single_wire',
    'gtceu:superconducting_coil',
    'gtceu:iv_field_generator',
    'gtceu:luv_fusion_reactor',
    'gtceu:neutron_reflector',
    'gtceu:luv_electric_pump',
    'gtceu:fusion_casing',
    'gtceu:ruthenium_ingot',
    'gtceu:darmstadtium_ingot',
    'gtceu:yttrium_barium_cuprate_single_cable'
  ]
  if (itemRegistry) {
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    for (let i = 0; i < questItems.length; i++) {
      let itemId = questItems[i]
      let found = ''
      try { found = '' + itemRegistry.getKey(itemRegistry.get(new ResourceLocation(itemId))) } catch (error) { found = '' }
      if (found !== itemId) fails.push('quest item missing ' + itemId)
    }
  }

  let lines = []
  let limit = fails.length < 80 ? fails.length : 80
  for (let i = 0; i < limit; i++) lines.push(fails[i])
  console.info('GTC_AUDIT_SUMMARY recipes=' + size + ' fails=' + fails.length + ' notes=' + notes.length + ' single_ingredients=' + singleCount + ' vanilla=' + vanillaHits)
  for (let i = 0; i < lines.length; i++) console.error('GTC_AUDIT_FAIL ' + lines[i])
  let noteLimit = notes.length < 40 ? notes.length : 40
  for (let i = 0; i < noteLimit; i++) console.info('GTC_AUDIT_NOTE ' + notes[i])
  if (fails.length === 0) console.info('GTC_AUDIT_OK')
  console.info('GTC_AUDIT_DONE')

  try {
    let cfg = JsonIO.read('config/gregtech_colony.json')
    if (cfg && cfg.recipe_audit_stop === true) {
      server.scheduleInTicks(40, function () {
        server.stop()
      })
    }
  } catch (error) {
    console.warn('gregtech_colony.json: ' + error)
  }
})
