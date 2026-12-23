---
title: control.normaliser
description: "Passes an unscaled input value through as a normalised modulation signal, allowing the connection system to apply the target's range."
factoryPath: control.normaliser
factory: control
polyphonic: false
tags: [control, normaliser, scaling, normalised, range]
cpuProfile:
  baseline: negligible
  polyphonic: false
  scalingFactors: []
seeAlso:
  - { id: "control.minmax", type: companion, reason: "The inverse operation -- converts normalised 0-1 to an unscaled range" }
  - { id: "control.converter", type: alternative, reason: "Converts between specific unit domains rather than normalising" }
commonMistakes:
  - title: "Pass a numerical position"
    wrong: "Expecting the Value slider range to normalise raw Hz or milliseconds"
    right: "Use control.minmax2norm to convert raw units to a position."
    explanation: "Normaliser forwards its input without dividing by the range or clamping it."
llmRef: |
  control.normaliser

  Passes a value through unchanged. The normalisation happens in the connection layer -- the output is treated as normalised 0-1, so the target parameter's range conversion is applied.

  Signal flow:
    Control node - no audio processing
    Value (0..1 via range) -> pass-through -> modulation out (normalised)

  CPU: negligible, monophonic

  Parameters:
    Value (0.0 - 1.0, default 0.0): input -- numerical position

  When to use:
    Commonly used (rank 22, 18 instances). Use when a raw source already produces 0-1 positions and a target needs range mapping.

  Common mistakes:
    Changing the slider range does not normalise raw inputs.

  See also:
    [companion] control.minmax -- inverse operation, normalised to unscaled
    [alternative] control.converter -- converts between specific unit domains
---

Use this node when a raw cable already carries a position between 0 and 1. It forwards the number unchanged as normalised modulation. For example, 0.5 selects the midpoint of a scaled target's range. The node does not clamp its input or convert raw units. To turn 6 in a 0-12 domain into 0.5, use control.minmax2norm.

## Signal Path

::signal-path
---
glossary:
  parameters:
    Value:
      desc: "Input position forwarded unchanged"
      range: "0.0 - 1.0"
      default: "0.0"
---

```
// control.normaliser - normalised pass-through
// control in -> control out (normalised)

onValueChange(input) {
    output = Value
}
```

::

## Parameters

::parameter-table
---
groups:
  - params:
      - { name: Value, desc: "Numerical position, normally between 0 and 1.", range: "0.0 - 1.0", default: "0.0" }
---
::

This node is monophonic and does not maintain per-voice state. The [control.minmax]($SN.control.minmax$) node performs the inverse operation: it takes a normalised 0-1 input and maps it to a custom unscaled range.

**See also:** $SN.control.minmax$ -- inverse operation converting normalised to unscaled, $SN.control.converter$ -- converts between specific unit domains
