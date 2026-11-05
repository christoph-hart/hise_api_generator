## startTimer

```javascript
// Start a panel timer after registering its callback.
const var panel = Content.getComponent("Panel1");

panel.setTimerCallback(function()
{
    panel.repaint();
});

panel.startTimer(30);
```

Use a ScriptPanel timer for interface animation, polling and periodic repaint work. The timer callback runs on the message thread and is suspended while no interface is present. Use `Engine.createTimerObject()` instead when the callback must continue without a visible interface.

Pitfalls:
- Call `setTimerCallback()` before `startTimer()`.
- Calling `startTimer()` again restarts the timer with the new interval.
- The timer is stopped automatically on script recompilation.
