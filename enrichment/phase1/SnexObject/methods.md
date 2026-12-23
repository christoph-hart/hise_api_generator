# SnexObject -- Method Analysis

## bindApiMethod

**Signature:** `void bindApiMethod(String classDotMethod)`
**Return Type:** `undefined`
**Call Scope:** init
**Minimal Example:** `{obj}.bindApiMethod("Engine.getUptime");`

**Description:**
Exposes a method on a registered global HiseScript API class as a directly callable SNEX function. Pass a `Class.method` string, such as `Engine.getUptime`. The method resolves the API class and registers the callable signature with the SNEX object. Binding must happen before `finalise()` and is restricted to `onInit`.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| classDotMethod | String | yes | Global API class and method, separated by a period. | Format: `Class.method`; the API class and method must be registered and callable. |

**Pitfalls:**
- Calling outside `onInit` reports a script error.
- Binding after finalisation reports a script error.
- Unknown classes, methods without callable signatures, or unsupported method signatures report script errors.

**Cross References:**
- `$API.SnexObject.finalise$`
- `$API.SnexObject.bindObjectMethod$`

## autolinkApiMethods

**Signature:** `void autolinkApiMethods(JSON optionalObjectList)`
**Return Type:** `undefined`
**Call Scope:** init
**Minimal Example:** `{obj}.autolinkApiMethods({});`

**Description:**
In backend builds, scans the SNEX source and automatically binds the registered HiseScript API methods referenced by that code. All registered global API classes are available to the scan. `optionalObjectList` may contain additional API class objects as its property values; each property's name is used as the callable label prefix. Only methods identified as used by the SNEX preprocessor are added to the runtime callable list. Call before `finalise()`. The method is a no-op in exported builds, where SNEX methods are expected to be linked already.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| optionalObjectList | JSON | yes | Optional JSON object whose property values are additional API class objects to scan. | Every property value must be an API class object; an invalid value reports a script error. Pass `{}` when no additional classes are needed. |

**Pitfalls:**
- Calling outside `onInit` or after finalisation reports a script error in backend builds.
- The optional JSON object is iterated when it is supplied. Invalid property values report `not a API class`.
- This method does not perform backend linking in exported builds; there it intentionally does nothing.
- Call before `finalise()` so discovered runtime functions are included in SNEX compilation.

**Cross References:**
- `$API.SnexObject.bindApiMethod$`
- `$API.SnexObject.bindObjectMethod$`
- `$API.SnexObject.finalise$`

## bindCallback

**Signature:** `void bindCallback(String id, Function callback)`
**Return Type:** `undefined`
**Call Scope:** init
**Minimal Example:** `{obj}.bindCallback("getValue", getValue);`

**Description:**
Binds an inline HiseScript function for invocation from SNEX or C++ code. The function is registered under the SNEX identifier `HiseScript.` followed by `id`. Use an inline function so it is safe to call from realtime SNEX code. Bind it before `finalise()` and during `onInit`.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| id | String | yes | Identifier used by the SNEX/C++ side, after the `HiseScript.` prefix. | Must match the identifier expected by SNEX/C++ code. |
| callback | Function | yes | HiseScript callable exposed to SNEX/C++. | Must be a callable object accepted by the scripting runtime. |

**Pitfalls:**
- Passing a non-callable value does not add a runtime callable.
- Calling outside `onInit` or after finalisation reports a script error.

**Cross References:**
- `$API.SnexObject.finalise$`
- `$API.SnexObject.createCallback$`

## bindObjectMethod

**Signature:** `void bindObjectMethod(ScriptObject object, String objectDotMethod)`
**Return Type:** `undefined`
**Call Scope:** init
**Minimal Example:** `{obj}.bindObjectMethod(Engine, "Engine.getUptime");`

**Description:**
Exposes a method on an existing HiseScript API object as a directly callable SNEX function. The first parameter must be a scripting API object. `objectDotMethod` supplies the callable label and method name, typically in `Class.method` form. Binding must happen before `finalise()` and is restricted to `onInit`.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| object | ScriptObject | yes | Existing scripting object whose method should be exposed. | Must be a valid scripting object. |
| objectDotMethod | String | yes | Label and method name used to resolve and register the callable. | Use `Class.method`; the method must provide a callable signature. |

**Pitfalls:**
- Passing a value that is not a valid scripting object cannot resolve an API method and reports a script error.
- Calling outside `onInit` or after finalisation reports a script error.

**Cross References:**
- `$API.SnexObject.bindApiMethod$`
- `$API.SnexObject.finalise$`

## createCallback

**Signature:** `var createCallback(String snexFunctionId, int numExpectedArgs)`
**Return Type:** `Function`
**Call Scope:** unsafe
**Call Scope Note:** Creates and retains a reference-counted callback wrapper. Do not call from the audio thread.
**Minimal Example:** `var fn = {obj}.createCallback("process", 1);`

**Description:**
Returns a HiseScript-callable function object that invokes the named function in the finalised SNEX object. The requested argument count must match the SNEX function's declared argument count. This method may be called after `finalise()`; unlike the binding and finalisation methods, it has no `onInit` restriction.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| snexFunctionId | String | yes | Identifier of the SNEX function to wrap. | Must identify a function in this SNEX object. |
| numExpectedArgs | Integer | yes | Number of arguments the returned callback will accept. | Must equal the SNEX function's argument count. |

**Pitfalls:**
- Calling before `finalise()` reports a script error.
- An unknown SNEX function or argument-count mismatch reports a script error.
- The callback wrapper is retained by the SnexObject for its lifetime.

**Cross References:**
- `$API.SnexObject.finalise$`
- `$API.SnexObject.bindCallback$`

## finalise

**Signature:** `void finalise()`
**Return Type:** `undefined`
**Call Scope:** init
**Minimal Example:** `{obj}.finalise();`

**Description:**
Finalises the runtime callables registered through `bindCallback()`, `bindApiMethod()`, and `bindObjectMethod()`, allowing the SNEX object to compile and resolve them. Call this after registering all callbacks and during `onInit`. Finalisation can be performed only once. SNEX URI errors are rethrown with the instance identifier and current script call location attached.

**Parameters:**
None.

**Pitfalls:**
- Register all callbacks and API methods before finalising the object.
- Calling outside `onInit` or calling `finalise()` more than once reports a script error.
- Finalisation can throw a URI error if the SNEX source or callable configuration is invalid.

**Cross References:**
- `$API.SnexObject.bindCallback$`
- `$API.SnexObject.bindApiMethod$`
- `$API.SnexObject.bindObjectMethod$`
- `$API.SnexObject.createCallback$`
