ScriptPanel timers are for UI work. Register the callback first, then call `startTimer(milliseconds)`. They run on the message thread and are automatically stopped on recompilation.

Unlike `Engine.createTimerObject()`, a ScriptPanel timer is tied to the interface. Its callback is suspended when no interface is present or the interface is suspended. This is useful for repaint-driven animation because it avoids polling while the UI cannot be displayed.

```javascript
const var panel = Content.getComponent("Panel1");
panel.setTimerCallback(function()
{
    panel.repaint();
});
panel.startTimer(30);
```
