// Откат IV: удалить этот файл.
// Ключ эпохи: сборочная линия требует дух Гайи и прецизионный механизм.

ServerEvents.recipes(function (event) {
  let CleanroomType = Java.loadClass('com.gregtechceu.gtceu.api.machine.multiblock.CleanroomType')

  // Иридий ванильно на 7680 EU и 4500 K. Катушки RTM уже держат 4500 K на токе EV.
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_iridium' })
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_iridium_gas' })
  event.recipes.gtceu.electric_blast_furnace('blast_iridium')
    .itemInputs('gtceu:iridium_dust')
    .circuit(1)
    .itemOutputs('gtceu:hot_iridium_ingot')
    .blastFurnaceTemp(4500)
    .duration(1100)
    .EUt(1920)
  event.recipes.gtceu.electric_blast_furnace('blast_iridium_gas')
    .itemInputs('gtceu:iridium_dust')
    .inputFluids(Fluid.of('gtceu:argon', 50))
    .circuit(2)
    .itemOutputs('gtceu:hot_iridium_ingot')
    .blastFurnaceTemp(4500)
    .duration(737)
    .EUt(1920)

  // Пластина HPIC и её нарезка на 7680 EU, а корпус управления линии собирается из чипа вручную.
  event.remove({ id: 'gtceu:chemical_reactor/hpic_wafer' })
  event.recipes.gtceu.chemical_reactor('hpic_wafer')
    .itemInputs('gtceu:mpic_wafer', '2x gtceu:indium_gallium_phosphide_dust')
    .inputFluids(Fluid.of('gtceu:vanadium_gallium', 288))
    .itemOutputs('gtceu:hpic_wafer')
    .duration(1200)
    .EUt(1920)
    .cleanroom(CleanroomType.CLEANROOM)
  event.remove({ id: 'gtceu:cutter/cut_hpic' })
  event.recipes.gtceu.cutter('cut_hpic')
    .itemInputs('gtceu:hpic_wafer')
    .itemOutputs('2x gtceu:hpic_chip')
    .duration(900)
    .EUt(1920)
    .cleanroom(CleanroomType.CLEANROOM)

  // Катушка и люк IV на 7680 EU. Трансформатора IV нет, ток EV уже есть.
  event.remove({ id: 'gtceu:assembler/voltage_coil_iv' })
  event.recipes.gtceu.assembler('voltage_coil_iv')
    .itemInputs('gtceu:magnetic_neodymium_rod', '16x gtceu:fine_iridium_wire')
    .circuit(1)
    .itemOutputs('gtceu:iv_voltage_coil')
    .duration(200)
    .EUt(1920)
  event.remove({ id: 'gtceu:assembler/energy_hatch_iv' })
  event.recipes.gtceu.assembler('energy_hatch_iv')
    .itemInputs('gtceu:iv_machine_hull', '2x gtceu:platinum_single_cable', '2x gtceu:hpic_chip', 'gtceu:iv_voltage_coil')
    .inputFluids(Fluid.of('gtceu:sodium_potassium', 3000))
    .itemOutputs('gtceu:iv_energy_input_hatch')
    .duration(200)
    .EUt(1920)

  event.remove({ output: 'gtceu:assembly_line' })
  event.shaped('gtceu:assembly_line', ['GHG', 'PCP', 'GHG'], {
    G: 'gtceu:assembly_line_grating',
    H: 'gtceu:assembly_line_unit',
    P: 'create:precision_mechanism',
    C: 'botania:life_essence'
  }).id('gregtech_colony:assembly_line')

  event.remove({ output: 'gtceu:iv_field_generator' })
  event.shaped('gtceu:iv_field_generator', ['WPW', 'EFE', 'WPW'], {
    W: 'gtceu:tungsten_steel_plate',
    P: 'botania:pixie_dust',
    E: 'minecraft:ender_eye',
    F: 'gtceu:iv_machine_hull'
  }).id('gregtech_colony:iv_field_generator')
})
