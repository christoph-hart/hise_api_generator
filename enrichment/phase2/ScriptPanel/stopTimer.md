## stopTimer

```javascript
const var panel = Content.getComponent("Panel1");

panel.setTimerCallback(function()
{
    if (panel.data.finished)
        panel.stopTimer();
});

panel.startTimer(30);
```

Stop a running ScriptPanel timer while keeping its callback registered. The same panel can be started again later with `startTimer()`.

Pitfalls:
- `stopTimer()` does not remove the callback.
- ScriptPanel timers do not run while no interface is present. Use a Timer object for background work.
