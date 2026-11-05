ScriptPanel::stopTimer() -> undefined

Thread safety: UNSAFE - stops the internal JUCE timer and mutates timer state.

Description: Stops the ScriptPanel timer while keeping the registered callback available for a later `startTimer()` call.

Dispatch/mechanics: Clears the stored timer interval and stops the internal timer through `SuspendableTimer`.

Pair with: `ScriptPanel.startTimer()` and `ScriptPanel.setTimerCallback()`.

Anti-patterns: Do not use this as a replacement for stopping an `Engine.createTimerObject()` timer. It only controls the ScriptPanel timer.

Source:
  hi_scripting/scripting/api/ScriptingApiContent.cpp:4566 -> ADD_API_METHOD_0(stopTimer)
  hi_tools/hi_tools/MiscToolClasses.cpp:1698 -> SuspendableTimer::stopTimer() -> internalTimer.stopTimer()
