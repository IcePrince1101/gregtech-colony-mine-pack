// Откат HV: удалить этот файл.
// Ключ эпохи: корпус фильтра чистой комнаты требует деорум и вентилятор Create.

ServerEvents.recipes(function (event) {
  // Ванильный обжиг нержавейки на 480 EU. До корпуса HV такого тока нет:
  // люк HV собирается из этой же стали. Катушки купроникеля держат 1700 K.
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_stainless_steel' })
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_stainless_steel_gas' })
  event.recipes.gtceu.electric_blast_furnace('blast_stainless_steel')
    .itemInputs('gtceu:stainless_steel_dust')
    .circuit(1)
    .itemOutputs('gtceu:stainless_steel_ingot')
    .blastFurnaceTemp(1700)
    .duration(1100)
    .EUt(120)
  event.recipes.gtceu.electric_blast_furnace('blast_stainless_steel_gas')
    .itemInputs('gtceu:stainless_steel_dust')
    .inputFluids(Fluid.of('gtceu:nitrogen', 1000))
    .circuit(2)
    .itemOutputs('gtceu:stainless_steel_ingot')
    .blastFurnaceTemp(1700)
    .duration(737)
    .EUt(120)

  event.remove({ output: 'gtceu:filter_casing' })
  event.shaped('gtceu:filter_casing', ['FDF', 'PHP', 'FDF'], {
    F: 'create:encased_fan',
    D: 'forbidden_arcanus:deorum_ingot',
    P: 'gtceu:hv_electric_pump',
    H: 'gtceu:hv_machine_hull'
  }).id('gregtech_colony:filter_casing')

  event.remove({ id: 'botania:alfheim_portal' })
  event.shaped('botania:alfheim_portal', ['WSW', 'WTW', 'WSW'], {
    W: '#botania:livingwood_logs',
    T: '#botania:terrasteel_nuggets',
    S: 'gtceu:stainless_steel_frame'
  }).id('gregtech_colony:alfheim_portal')

  event.remove({ id: 'bloodmagic:altar/masterbloodorb' })
  event.custom({
    type: 'bloodmagic:altar',
    altarSyphon: 50000,
    consumptionRate: 30,
    drainRate: 50,
    input: { item: 'gtceu:advanced_integrated_circuit' },
    output: { item: 'bloodmagic:masterbloodorb' },
    upgradeLevel: 3
  }).id('gregtech_colony:master_orb')
})
