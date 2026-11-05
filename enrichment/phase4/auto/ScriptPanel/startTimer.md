Starts or restarts the ScriptPanel timer at the specified interval in milliseconds. Register a zero-parameter callback with `setTimerCallback()` before starting the timer.

> [!Warning:UI-dependent timer] ScriptPanel timers are suspended when no interface is present or the interface is suspended. Use `Engine.createTimerObject()` for work that must continue without a visible interface.

```javascript
const var panel = Content.getComponent("Panel1");
panel.setTimerCallback(function()
{
    this.repaint();
});
panel.startTimer(30);
```

Calling `startTimer()` again changes the interval and restarts the timer. The timer is also stopped automatically on script recompilation.
