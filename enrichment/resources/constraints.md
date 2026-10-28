# Constraint Guide

This guide contains the syntax and rules for the JSON constraints file that is loaded and embedded by the HISE Shadow parser.

## File Structure

The JSON file contains checks for methods of a class for each parameter in the following structure:

```json
{
  "ClassName":
  {
    "methodName":
    {
      "argumentId": [
        "CheckType.argument",
        "CheckType.argument"
      ]
    }	
  }
}
```

The `argumentId` must match the argument name in the full JSON help document. There is a special sentinel argument ID, `this`, which is used for checks that are not bound to a parameter or for methods without parameters. The `this` value contains the Lightweight diagnostic object.

If a parameter needs more than one independent check, the normalized representation may contain multiple check entries.

## Check Syntax

A normalized constraint is a string consisting of a check type followed by an optional argument. Each argument entry contains an array of one or more normalized constraints:

```text
CheckType.argument
```

Arguments that contain structured data use valid JSON:

```text
RangeCheck.{"min":0,"max":127,"inclusive":true,"clamps":false}
```

## Override warning level & message

To customize the diagnostic message, or to promote or demote its severity, use the `Check$?Severity$:Message$>Hint` syntax, for example:

```text
MethodTouched.startNewSubPath$?warning$:addArc needs a bounding box to be rendered consistently$>Call startNewSubPath twice with the top-left and bottom right corner of the area for a consistent bounding
```

> Omit the point at the end of a sentence, HISE will add that for you in the diagnostic message.

The available severity strings are:

```text
"error"
"warning"
"info"
"hint"
```

These map to `hise::DiagnosticBase::DiagnosticResult::getSeverityString()`.

## Check categories

These checks are available:

### Range checks

Use `RangeCheck` for numeric lower bounds, upper bounds, or intervals:

```text
RangeCheck.{"min":0,"inclusive":true}
RangeCheck.{"max":127,"inclusive":true}
RangeCheck.{"min":0.0,"max":1.0,"inclusive":true,"clamps":true}
```

- `inclusive: true` means the endpoints are valid (`>=` / `<=`).
- `inclusive: false` means the endpoints are excluded (`>` / `<`).
- Omit `min` or `max` for one-sided ranges.
- Use `clamps: true` when the runtime accepts an out-of-range value but clamps it. Diagnostics should emit a hint or warning, not an error.
- Use `clamps: false` when the source explicitly says that no range validation or clamping is performed.
- A symbolic preprocessor bound uses `$PP.NAME$`:

```text
RangeCheck.{"min":0,"max":"$PP.MAX_SCRIPT_HEIGHT$","inclusive":true}
```

- A bound requiring a custom runtime expression uses `$CUSTOM.expression$`:

```text
RangeCheck.{"min":0,"max":"$CUSTOM.getNumAttributes() - 1$","inclusive":true}
```

### Callback checks

Use `CallbackArgCheck` when a parameter receives a callback. The basic form records arity and callback requirements:

```text
CallbackArgCheck.2.Inline
CallbackArgCheck.3.Realtime
CallbackArgCheck.1.Function
```

When the callback's argument types are known, use the typed form:

```text
CallbackArgCheck.Function(Graphics)
CallbackArgCheck.Inline(ScriptSlider, double)
```

The typed form contains the callback mode followed by the callback argument types in order. Separate multiple callback argument types with commas. It is preferred when the C++ source or established API semantics provide the types. `ScriptPanel.setPaintRoutine` always receives a `Graphics` object, while `ScriptSlider.setControlCallback` receives `(ScriptSlider, double)` even though the original constraint only states the callback arity.

Callback argument types may be scripting object names from the API reference or one of these built-in values:

```text
Integer, Double, undefined, void, var, JSON, ScriptObject,
NotUndefined, bool, Object, Number, AudioData, int, double, float, obj, event
```

A callback argument type may have a trailing `?` to mark it as optional:

```text
CallbackArgCheck.Function(String, int?)
CallbackArgCheck.Inline(ScriptPanel, var?)
CallbackArgCheck.Realtime?sync(int, int?)
```

Optional callback arguments must come after all required arguments. The example with `String, int?` accepts callbacks with either one or two declared parameters. The `?` in `int?` is distinct from the conditional realtime `?argumentId` modifier, which appears before the argument list.

If a callback argument has the generic `Object` type, you can override it with a custom diagnostic type using this syntax:

```text
CallbackArgCheck.Function(MetaObjects::ClassId)
```

`ClassId` must be registered in `hise::LightweightDiagnostics::Factory::registerMetaType()` and implemented as a custom check class that performs the diagnostic.

The available realtime modes are:

- `Function`: callback/function required; use only when the arity is known.
- `Inline`: callback must be an inline function.
- `Realtime`: callback must be realtime-capable.

#### Conditional realtime restrictions

Conditional realtime requirements can be checked with the syntax

```text
CallbackArgCheck.Realtime?argumentId(...)
```

Here, the bare `?` is followed directly by the controlling `argumentId`. This is different from a severity override, where the `?` is followed by a severity and then `$:`. The `argumentId` is the name of the parameter that sets the notification type. If the given variable evaluates to `AsyncNotification` (which requires a hardcoded literal in the calling code), then this diagnostic realtime restriction will be demoted to `Function` to allow async function callbacks.

This is because many functions allow a non-realtime function to be used in async notifications:

```js
const var th = Engine.createTransportHandler();

// Fail, sync callbacks must be inline functions
th.setOnTempoChange(SyncNotification, function(isPlaying)
{
	
});

// OK, async callbacks don't need to be realtime safe
th.setOnTempoChange(AsyncNotification, function(isPlaying)
{
	
});
```

#### Predefined JSON arguments

If a callback expects a JSON object with a predefined structure, you can give the check argument a type hint. This creates a diagnostic object that verifies `Object.property` accesses against the given structure. Use this syntax:

```text
CallbackArgCheck.Function(JSON{"Type":"String","rowIndex":"int","columnId":"String","value":"var"})
```

With this information, the shadow parser can detect errors like this:

```javascript
x.setCallback(function(obj)
{
	Console.print(obj.columnID); // wrong: parameter object has `columnId` property
});
```

### Runtime ID checks

Use `RuntimeIdCheck.<target>` when a value must resolve against a runtime-owned collection or object:

```text
RuntimeIdCheck.DspNetwork
RuntimeIdCheck.ScriptComponent
RuntimeIdCheck.ScriptComponentProperty
RuntimeIdCheck.CurveEq
RuntimeIdCheck.ExternalDataHolder
RuntimeIdCheck.Expansions
RuntimeIdCheck.Modulator
```

Internal C++ class names should be reduced to the runtime concept used by the script API. Manual mappings are appropriate when the target concept depends on HISE-specific knowledge.

### Object type checks

Use `ObjectType.<type>` when the object type is statically checkable:

```text
ObjectType.File
ObjectType.JSON
ObjectType.Array
```

Do not attempt to validate the types of dynamically resolved array elements at parser stage. A constraint that requires an array may still produce `ObjectType.Array` even when its element-level requirements are skipped.

### String validators

Use `StringValidator.ValidVariableId` for identifiers accepted by Content creation methods, including `Content.addXXX()` methods:

```text
StringValidator.ValidVariableId
```

Use `StringValidator.Option[...]` for a finite set of string options. The values must be confirmed from the source when the enrichment text does not list them:

```text
StringValidator.Option["Back","Default","Front","AlwaysOnTop"]
```

### Deprecation checks

If a method is deprecated or superseded by another method, use this check to emit a diagnostic that names the better method:

```
Deprecated.betterMethod
```

> For more context, append a severity override and explanation, for example: `Deprecated.betterMethod$?warning$:Use betterMethod instead`. Here, `warning|hint` means that either severity may be used; the pipe is not part of the severity value.

### Graphics checks

Use dedicated graphics checks for common HISE graphics argument conventions:

```text
GraphicsCheck.Area
GraphicsCheck.Point
GraphicsCheck.ValidColour
GraphicsCheck.ColourSet
GraphicsCheck.FontSet
GraphicsCheck.ValidJustification
```

- `GraphicsCheck.Area` accepts a `Rectangle` object or a four-element array representing a rectangle.
- `GraphicsCheck.Point` accepts the graphics API's point representation, established here as a two-element array.
- `GraphicsCheck.ValidColour` accepts the colour representations supported by the graphics/colour API, such as ARGB integers, hexadecimal strings, or named constants.
- `GraphicsCheck.ColourSet` checks whether `g.setColour()` or `g.setGradientFill()` was called before this method. If neither was called, the graphics operation uses the default black colour. This check emits a warning rather than an error.
- `GraphicsCheck.FontSet` checks whether a font was set before a text drawing operation.
- `GraphicsCheck.ValidJustification` checks whether a text justification value is valid for the graphics API.

### Conditional checks

Use `Conditional.<parameterName>` when one parameter's validity depends on another parameter, or when the relationship is obvious but the actual validation requires custom logic:

```text
Conditional.type
Conditional.propertyId
Conditional.yOffset
Conditional.chainIndex
Conditional.attributeIndex
```

The suffix identifies the controlling parameter. For example, the `value` argument in `setStyleSheetProperty(value)` depends on `type`, while `newValue` in `ScriptButton.set(propertyId, newValue)` depends on `propertyId`.

This is also a generic escape hatch for context-sensitive checks such as looking up modulation chains or attribute definitions in the target module.

### Touched methods

Some methods require an earlier method to be called first.

`MethodTouched.methodName`

`methodName` is the name of the function without parentheses or arguments. There is also a special command argument that resets the touched method tracker. Use it when a function resets its internal state and the prerequisite method must be called again.

```text
MethodTouched.$Reset$
```

An example for this is the `Path.reset()` method that clears the internal path data and thus requires to call `startSubPath()` again to establish a bounding box for `addArc`.