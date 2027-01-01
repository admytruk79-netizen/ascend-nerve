package com.hiddenlaws.resonancecards;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TouchPulse.class);
        super.onCreate(savedInstanceState);
    }
}
