# SnexObject -- Class Analysis

## Brief
A SNEX callable object that binds HiseScript callbacks and API methods for SNEX or C++ code.

## Purpose
`SnexObject` creates a SNEX object from a source file. Before finalisation, it can expose HiseScript callbacks, global API methods, and methods on existing HiseScript API objects to SNEX. In backend builds, `autolinkApiMethods()` scans the SNEX source and automatically binds the API methods used by the code. After finalisation, `createCallback()` retrieves a SNEX function as a HiseScript-callable function object. Callback and method binding plus finalisation are restricted to `onInit`; callbacks can only be retrieved after finalisation.

## obtainedVia
`Engine.createSnexObject(fileName, instanceId)`

## minimalObjectToken
snex

## codeExample
```javascript
inline function getValue()
{
    return 0.5;
}

const var snex = Engine.createSnexObject("my_snex_file.h", "mySnexInstance");
snex.bindCallback("getValue", getValue);
snex.autolinkApiMethods({});
snex.finalise();
const var callback = snex.createCallback("process", 1);
```

## Constants
None.

## Dynamic Constants
None.

## Common Mistakes
- Bind callbacks and API methods before calling `finalise()`.
- `finalise()` can only be called once.
- Calling the binding methods or `finalise()` outside `onInit` reports a script error.
- `createCallback()` requires successful finalisation and an existing SNEX function with the requested argument count.
- `bindApiMethod()` takes a `Class.method` string. `bindObjectMethod()` takes an API object and a method name string.
- `autolinkApiMethods()` is a backend convenience. It is a no-op in exported builds, where SNEX runtime methods are expected to be linked already.

## Alternatives
None.

## Related Preprocessors
None.

## Diagnostic Ideas
Reviewed: Yes
Count: 0
Rationale: Binding and lifecycle mistakes are reported by explicit runtime guards and method resolution errors; there are no additional source-pattern checks that would provide a reliable parse-time diagnostic.
