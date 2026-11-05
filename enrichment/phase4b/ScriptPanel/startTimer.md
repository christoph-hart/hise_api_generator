ScriptPanel::startTimer(int milliseconds) -> undefined

Thread safety: UNSAFE - starts a JUCE timer on the message thread and mutates timer state.

Required setup: Register a zero-argument callback with `setTimerCallback()` before starting.

Dispatch/mechanics: Stores the interval in `SuspendableTimer`, then starts its internal timer unless the timer is suspended. Each tick dispatches to the panel timer callback. HISE suspends ScriptPanel timers when the interface is unavailable or suspended, so they do not provide a background timer source.

Pair with: `ScriptPanel.setTimerCallback()` and `ScriptPanel.stopTimer()`. Use `Timer.startTimer()` for a timer that must continue without an interface.

Anti-patterns: Do not use a ScriptPanel timer for non-UI work that must continue while the plugin editor is closed. Do not start it before registering the callback.

Source:
  hi_scripting/scripting/api/ScriptingApiContent.cpp:4565 -> ADD_API_METHOD_1(startTimer)
  hi_tools/hi_tools/MiscToolClasses.cpp:1688 -> SuspendableTimer::startTimer() -> internalTimer.startTimer()
  hi_scripting/scripting/api/ScriptingApiContent.cpp:8770 -> suspendTimer() when the interface is suspended
