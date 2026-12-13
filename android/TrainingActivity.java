package cn.jianlian.workout;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.*;
import android.app.Notification;
import android.app.NotificationManager;
import android.provider.Settings;
import android.webkit.*;
import android.widget.Toast;
import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import org.json.JSONObject;

public class TrainingActivity extends Activity {
    private WebView page;
    private final BroadcastReceiver changes = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) { refresh(); }
    };
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Path previousModel = getNoBackupFilesDir().toPath().resolve("voice-cn-0.22");
        if (Files.exists(previousModel)) new Thread(() -> removePreviousModel(previousModel)).start();
        page = new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowContentAccess(false);
        page.getSettings().setAllowFileAccessFromFileURLs(false);
        page.getSettings().setAllowUniversalAccessFromFileURLs(false);
        // The interface is for packaged, offline assets only. No external frames or network.
        page.getSettings().setBlockNetworkLoads(true);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) { return true; }
        });
        page.addJavascriptInterface(new Device(), "JianlianDevice");
        setContentView(page);
        IntentFilter filter = new IntentFilter(TrainingService.CHANGED);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(changes, filter, RECEIVER_NOT_EXPORTED);
        else registerReceiver(changes, filter);
        page.loadUrl("file:///android_asset/index.html");
    }
    private void refresh() {
        page.evaluateJavascript("window.dispatchEvent(new Event('jianlian-device-update'))", null);
    }
    private static void removePreviousModel(Path model) {
        try {
            Files.walkFileTree(model, new SimpleFileVisitor<Path>() {
                @Override public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                    Files.deleteIfExists(file);
                    return FileVisitResult.CONTINUE;
                }
                @Override public FileVisitResult postVisitDirectory(Path dir, IOException error) throws IOException {
                    if (error != null) throw error;
                    Files.deleteIfExists(dir);
                    return FileVisitResult.CONTINUE;
                }
            });
        } catch (IOException e) {
            android.util.Log.w("TrainingActivity", "Could not remove the retired dictation model", e);
        }
    }
    @Override public void onResume() { super.onResume(); if (page != null) refresh(); }
    @Override public void onDestroy() {
        unregisterReceiver(changes);
        page.removeJavascriptInterface("JianlianDevice");
        page.destroy();
        super.onDestroy();
    }
    @Override public void onBackPressed() { moveTaskToBack(true); }
    public final class Device {
        @JavascriptInterface public String snapshot() { return WorkoutState.snapshot(TrainingActivity.this).toString(); }
        @JavascriptInterface public int replace(int expected, String json) {
            JSONObject old = WorkoutState.snapshot(TrainingActivity.this);
            int revision = WorkoutState.replace(TrainingActivity.this, expected, json);
            if (revision < 0 || revision == expected) return revision;
            if ("null".equals(json)) stopService(new Intent(TrainingActivity.this, TrainingService.class));
            else {
                runOnUiThread(() -> {
                    if (old.isNull("workout") && Build.VERSION.SDK_INT >= 33 &&
                            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
                    TrainingService.update(TrainingActivity.this);
                });
            }
            return revision;
        }
        @JavascriptInterface public String liveStatus() {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (!nm.areNotificationsEnabled()) return "简炼通知已关闭";
            if (Build.VERSION.SDK_INT < 36) return "系统使用普通训练通知";
            if (!nm.canPostPromotedNotifications()) return "系统尚未允许简炼突出显示实时通知";
            for (android.service.notification.StatusBarNotification n : nm.getActiveNotifications()) {
                if (n.getId()!=41) continue;
                Notification notification = n.getNotification();
                if ((notification.flags & Notification.FLAG_PROMOTED_ONGOING)!=0) return "系统已提升本次训练通知";
                if (!notification.hasPromotableCharacteristics()) return "本次通知不符合 Android 实时通知条件";
                return "本次通知符合 Android 条件，系统当前仍以普通通知显示";
            }
            return "系统允许实时通知，开始训练后可查看状态";
        }
        @JavascriptInterface public void openLiveSettings() { runOnUiThread(() -> {
            NotificationManager nm=getSystemService(NotificationManager.class);
            String action = Build.VERSION.SDK_INT >= 36 && nm.areNotificationsEnabled() ?
                    Settings.ACTION_APP_NOTIFICATION_PROMOTION_SETTINGS : Settings.ACTION_APP_NOTIFICATION_SETTINGS;
            try { startActivity(new Intent(action).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName())); }
            catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    android.net.Uri.parse("package:"+getPackageName()))); }
        }); }
    }
    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request == 7 && results.length > 0 && results[0] != PackageManager.PERMISSION_GRANTED)
            Toast.makeText(this, "开启简炼通知后，锁屏才会显示训练卡片", Toast.LENGTH_LONG).show();
    }
}
