Scans the SNEX source and links the HISEScript API methods it uses, so you do not have to bind each global method separately. Pass `{}` when you only need the global APIs; include additional API objects in the JSON argument when the SNEX code uses them.

> [!Warning:HISE IDE only] This automatic linking works in the HISE IDE. Exported plugins do not scan the source at runtime.
