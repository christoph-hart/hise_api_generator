## isBeatportAccess

**Signature:** `bool isBeatportAccess()`
**Return Type:** `Integer`
**Call Scope:** unsafe.fileIO|synchronisation
**Call Scope Note:** Performs file or external I/O, uses synchronisation and may block. Avoid calling it from the audio thread.
**Minimal Example:** `var access = {obj}.isBeatportAccess();`

**Description:**
Returns whether the current session has valid Beatport access. When `HISE_INCLUDE_BEATPORT` is enabled, delegates to the Beatport SDK. In simulation mode (default), waits 500ms to mimic SDK latency and returns `true` if `validate_response.json` exists in the project's `AdditionalSourceCode/beatport/` folder.

**Parameters:**
None.

**Pitfalls:**
None.

**Cross References:**
- `$API.BeatportManager.validate$`
- `$API.BeatportManager.setProductId$`
- `$API.Engine.createBeatportManager$`

## setProductId

**Signature:** `void setProductId(String productId)`
**Return Type:** `undefined`
**Call Scope:** unsafe.fileIO|allocation
**Call Scope Note:** Performs file or external I/O, allocates memory. Avoid calling it from the audio thread.
**Minimal Example:** `{obj}.setProductId("my-product-id");`

**Description:**
Sets the Beatport product identifier for this manager instance. When `HISE_INCLUDE_BEATPORT` is enabled, passes the ID to the Beatport SDK. In simulation mode (default), logs the product ID to the HISE console via `debugToConsole`.

**Parameters:**

| Name | Type | Forced | Description | Constraints |
|------|------|--------|-------------|-------------|
| productId | String | no | The Beatport product identifier string. | -- |

**Pitfalls:**
None.

**Cross References:**
- `$API.BeatportManager.validate$`
- `$API.BeatportManager.isBeatportAccess$`
- `$API.Engine.createBeatportManager$`

## validate

**Signature:** `var validate()`
**Return Type:** `JSON`
**Call Scope:** unsafe.fileIO|synchronisation
**Call Scope Note:** Performs file or external I/O, uses synchronisation and may block. Avoid calling it from the audio thread.
**Minimal Example:** `var result = {obj}.validate();`

**Description:**
Validates the current Beatport access and returns the result as a JSON object. When `HISE_INCLUDE_BEATPORT` is enabled, delegates to the Beatport SDK. In simulation mode (default), waits 1.5s to mimic network latency, then reads and parses `{project}/AdditionalSourceCode/beatport/validate_response.json`. Throws a script error if the file is missing or contains invalid JSON. The returned object structure depends on the Beatport SDK response format.

**Parameters:**
None.

**Pitfalls:**
None.

**Cross References:**
- `$API.BeatportManager.isBeatportAccess$`
- `$API.BeatportManager.setProductId$`
- `$API.Engine.createBeatportManager$`

## getBeatportProjectFolder

**Disabled:** no-op
**Disabled Reason:** Static C++ utility method (`static File getBeatportProjectFolder(MainController*)`) used internally by the simulation code paths. Not registered as a scripting API method and not callable from HiseScript. Backend-only (`USE_BACKEND` guard).
