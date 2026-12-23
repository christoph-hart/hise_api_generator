# SnexObject

`SnexObject` connects a SNEX source file to HISEScript. Use it when your SNEX code needs to call HISEScript functions, or when a HISEScript callback needs to call a function in SNEX. Set up the links and call `finalise()` during `onInit` before using the SNEX object.

```js
inline function getValue()
{
    return 0.5;
}

const var snex = Engine.createSnexObject("my_snex_file.h", "mySnexInstance");
snex.bindCallback("getValue", getValue);
snex.finalise();
```

Once finalised, you can get a HISEScript function for a named SNEX function with `createCallback()` and pass it to other APIs that accept callbacks.

> `autolinkApiMethods()` scans and links used API methods in the HISE IDE. It does nothing in exported plugins, where SNEX methods are expected to be linked already.
