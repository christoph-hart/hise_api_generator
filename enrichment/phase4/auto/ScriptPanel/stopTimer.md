Stops the ScriptPanel timer without clearing its registered callback. Call `startTimer()` later to resume the same callback.

```javascript
panel.stopTimer();
```

ScriptPanel timers are UI-dependent and are suspended when no interface is present. Use a Timer object from `Engine.createTimerObject()` when the timer must continue running without a visible interface.
