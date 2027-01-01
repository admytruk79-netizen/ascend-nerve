package com.hiddenlaws.resonancecards;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/** One pulse, with its strength: times are on, off, on ... in milliseconds, amps are 0 to 255. */
@CapacitorPlugin(name = "TouchPulse")
public class TouchPulse extends Plugin {
    @PluginMethod
    public void pulse(PluginCall call) {
        JSArray t = call.getArray("times"), a = call.getArray("amps");
        Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        if (t == null || a == null || t.length() != a.length() || v == null || !v.hasVibrator()) { call.reject("No vibration"); return; }
        try {
            long[] times = new long[t.length() + 1];
            int[] amps = new int[times.length];
            for (int i = 1; i < times.length; i++) {
                times[i] = Math.max(0, Math.min(1000, t.getLong(i - 1)));
                amps[i] = Math.max(0, Math.min(255, a.getInt(i - 1)));
            }
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(times, amps, -1));
            else v.vibrate(times, -1);
            call.resolve();
        } catch (JSONException e) { call.reject("Bad pulse"); }
    }
}
