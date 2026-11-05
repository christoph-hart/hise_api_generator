Use `stopTimer()` to stop a ScriptPanel timer without removing its callback. This is useful for one-shot animations and cleanup when a visual task is complete. The timer can be restarted later with `startTimer()`.

```javascript
panel.stopTimer();
```
