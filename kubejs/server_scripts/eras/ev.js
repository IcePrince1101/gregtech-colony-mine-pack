// Откат EV: удалить этот файл.
// Ключ эпохи: вольфрамосталь в электродуговой печи требует пыль иесниума.
// Отдельный компонент Create схемой не задан, поэтому его нет.

ServerEvents.recipes(function (event) {
  // Нихром и вольфрам ванильно на 1920 EU, а катушки нихрома и слиток вольфрама
  // нужны раньше, чем появляется ток EV. Температуры те же: 2700 K и 3600 K.
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_nichrome' })
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_nichrome_gas' })
  event.recipes.gtceu.electric_blast_furnace('blast_nichrome')
    .itemInputs('gtceu:nichrome_dust')
    .circuit(1)
    .itemOutputs('gtceu:hot_nichrome_ingot')
    .blastFurnaceTemp(2700)
    .duration(1300)
    .EUt(480)
  event.recipes.gtceu.electric_blast_furnace('blast_nichrome_gas')
    .itemInputs('gtceu:nichrome_dust')
    .inputFluids(Fluid.of('gtceu:nitrogen', 1000))
    .circuit(2)
    .itemOutputs('gtceu:hot_nichrome_ingot')
    .blastFurnaceTemp(2700)
    .duration(871)
    .EUt(480)

  event.remove({ id: 'gtceu:electric_blast_furnace/blast_tungsten' })
  event.remove({ id: 'gtceu:electric_blast_furnace/blast_tungsten_gas' })
  event.recipes.gtceu.electric_blast_furnace('blast_tungsten')
    .itemInputs('gtceu:tungsten_dust')
    .circuit(1)
    .itemOutputs('gtceu:hot_tungsten_ingot')
    .blastFurnaceTemp(3600)
    .duration(1800)
    .EUt(480)
  event.recipes.gtceu.electric_blast_furnace('blast_tungsten_gas')
    .itemInputs('gtceu:tungsten_dust')
    .inputFluids(Fluid.of('gtceu:helium', 100))
    .circuit(2)
    .itemOutputs('gtceu:hot_tungsten_ingot')
    .blastFurnaceTemp(3600)
    .duration(1206)
    .EUt(480)

  // Нарезка PIC на 1920 EU, а трансформатор EV собирается из этого чипа вручную.
  let CleanroomType = Java.loadClass('com.gregtechceu.gtceu.api.machine.multiblock.CleanroomType')
  event.remove({ id: 'gtceu:cutter/cut_pic' })
  event.recipes.gtceu.cutter('cut_pic')
    .itemInputs('gtceu:mpic_wafer')
    .itemOutputs('4x gtceu:mpic_chip')
    .duration(900)
    .EUt(480)
    .cleanroom(CleanroomType.CLEANROOM)

  event.remove({ type: 'gtceu:electric_blast_furnace', output: 'gtceu:hot_tungsten_steel_ingot' })
  event.recipes.gtceu.electric_blast_furnace('tungsten_steel')
    .itemInputs('#forge:ingots/tungsten', '#forge:ingots/steel', 'occultism:iesnium_dust')
    .itemOutputs('gtceu:hot_tungsten_steel_ingot')
    .blastFurnaceTemp(3000)
    .duration(800)
    .EUt(480)

  event.recipes.gtceu.chemical_bath('ev_wafer_life')
    .itemInputs('gtceu:silicon_wafer')
    .inputFluids(Fluid.of('bloodmagic:life_essence_fluid', 250))
    .itemOutputs('gtceu:phosphorus_wafer')
    .duration(200)
    .EUt(480)

  event.remove({ id: 'botania:terra_plate' })
  event.shaped('botania:terra_plate', ['LLL', '0M1', '2T3'], {
    L: 'minecraft:lapis_block',
    0: 'botania:rune_water',
    1: 'botania:rune_fire',
    2: 'botania:rune_earth',
    3: 'botania:rune_air',
    M: 'gtceu:titanium_plate',
    T: 'botania:rune_mana'
  }).id('gregtech_colony:terra_plate')
})
