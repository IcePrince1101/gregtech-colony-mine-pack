// Откат термояда: удалить этот файл.
// Плутоний-241 есть только в термояде, а контроллер MK I просит его пластину.
// Дармштадтий стартует с 200 млн EU, а MK I вмещает не больше 160 млн.

ServerEvents.recipes(function (event) {
  event.remove({ id: 'gtceu:assembly_line/fusion_reactor_mk1' })
  event.recipes.gtceu.assembly_line('fusion_reactor_mk1')
    .itemInputs(
      'gtceu:superconducting_coil',
      '4x gtceu:quantum_processor_mainframe',
      'gtceu:double_naquadah_plate',
      'gtceu:double_osmiridium_plate',
      '2x gtceu:iv_field_generator',
      '64x gtceu:uhpic_chip',
      '32x gtceu:indium_tin_barium_titanium_cuprate_single_wire'
    )
    .inputFluids(Fluid.of('gtceu:soldering_alloy', 1152), Fluid.of('gtceu:niobium_titanium', 1152))
    .itemOutputs('gtceu:luv_fusion_reactor')
    .duration(800)
    .EUt(30720)
    .scannerResearch(Item.of('gtceu:indium_tin_barium_titanium_cuprate_single_wire'))

  event.remove({ id: 'gtceu:fusion_reactor/arsenic_and_ruthenium_to_darmstadtium_plasma' })
  event.recipes.gtceu.fusion_reactor('arsenic_and_ruthenium_to_darmstadtium_plasma')
    .inputFluids(Fluid.of('gtceu:arsenic', 32), Fluid.of('gtceu:ruthenium', 16))
    .outputFluids(Fluid.of('gtceu:darmstadtium', 16))
    .duration(32)
    .EUt(30720)
    .fusionStartEU(80000000)

  event.recipes.gtceu.extractor('arsenic_gas')
    .itemInputs('gtceu:arsenic_dust')
    .outputFluids(Fluid.of('gtceu:arsenic', 1000))
    .duration(80)
    .EUt(30)

  event.recipes.gtceu.extractor('ruthenium_fluid')
    .itemInputs('gtceu:ruthenium_ingot')
    .outputFluids(Fluid.of('gtceu:ruthenium', 144))
    .duration(40)
    .EUt(120)
})
