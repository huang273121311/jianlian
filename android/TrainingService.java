package cn.jianlian.workout;

import android.app.*;
import android.content.*;
import android.os.*;
import org.json.*;

public class TrainingService extends Service {
    static final String CHANGED = "cn.jianlian.workout.CHANGED";
    private static final String CHANNEL = "active_workout";
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable expire = this::show;
    private PendingIntent wakeAtDeadline;
    static void update(Context context) {
        Intent refresh = new Intent(context, TrainingService.class);
        context.startForegroundService(refresh);
    }
    @Override public void onCreate() {
        super.onCreate();
        NotificationChannel channel = new NotificationChannel(CHANNEL, "进行中的训练", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setSound(null,null);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }
    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getAction() != null) try {
            if (WorkoutState.apply(this, intent.getAction(), intent.getIntExtra("revision",-1),System.currentTimeMillis())) changed();
        } catch (JSONException e) { android.util.Log.e("Training", "Invalid workout", e); }
        show();
        return START_STICKY;
    }
    private void changed() { sendBroadcast(new Intent(CHANGED).setPackage(getPackageName())); }
    private PendingIntent open() {
        Intent intent = new Intent(this, TrainingActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(this,0,intent,PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private void action(Notification.Builder b, String title, String operation, int revision) {
        Intent intent = new Intent(this,TrainingService.class).setAction(operation).putExtra("revision",revision);
        intent.setData(android.net.Uri.parse("jianlian://set/"+revision+"/"+operation));
        PendingIntent command = PendingIntent.getService(this,0,intent,PendingIntent.FLAG_IMMUTABLE);
        b.addAction(new Notification.Action.Builder(null,title,command).build());
    }
    private void show() {
        handler.removeCallbacks(expire);
        cancelDeadline();
        JSONObject state = WorkoutState.snapshot(this), workout = state.optJSONObject("workout");
        if (workout == null) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return; }
        try {
            int revision = state.getInt("revision");
            long end = WorkoutState.deadline(workout), now = System.currentTimeMillis();
            if (end != 0 && end <= now && WorkoutState.apply(this,"expired",revision,now)) { changed(); show(); return; }
            int[] at = WorkoutState.current(workout);
            JSONObject exercise = at == null ? null : workout.getJSONArray("exercises").getJSONObject(at[0]);
            String position = at == null ? "" : exercise.optString("name") + " · 第 " + (at[1]+1) + "/" + exercise.getJSONArray("rows").length() + " 组";
            Notification.Builder b = new Notification.Builder(this,CHANNEL)
                    .setSmallIcon(android.R.drawable.ic_menu_recent_history).setContentIntent(open())
                    .setVisibility(Notification.VISIBILITY_PUBLIC).setOnlyAlertOnce(true).setOngoing(true).setShowWhen(false);
            Bundle extras = new Bundle();
            extras.putBoolean("android.requestPromotedOngoing",true);
            b.addExtras(extras);
            if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
            if (end > now) {
                b.setContentTitle("组间休息").setContentText("下一组 · "+position)
                        .setWhen(end).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
                action(b,"−15 秒","minus",revision); action(b,"跳过","skip",revision); action(b,"+15 秒","plus",revision);
                handler.postDelayed(expire,end-now);
                Intent alarm = new Intent(this,TrainingService.class).setAction("expired").putExtra("revision",revision);
                wakeAtDeadline = PendingIntent.getForegroundService(this,42,alarm,PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,end,wakeAtDeadline);
            } else if (at != null) {
                b.setContentTitle(position).setContentText(workout.optString("name"));
                if (Build.VERSION.SDK_INT >= 36) b.setShortCriticalText("第"+(at[1]+1)+"组");
                if (WorkoutState.valid(exercise.getJSONArray("rows").getJSONObject(at[1]))) action(b,"完成本组","complete",revision);
                else b.setContentText("打开简炼，补齐本组重量和次数");
            } else {
                b.setContentTitle(workout.optString("name")).setContentText(workout.getJSONArray("exercises").length()==0 ?
                        "打开简炼添加动作" : "本次训练已完成，打开简炼保存");
            }
            startForeground(41,b.build());
        } catch (JSONException e) { android.util.Log.e("Training","Invalid workout",e); stopSelf(); }
    }
    private void cancelDeadline() {
        if (wakeAtDeadline != null) getSystemService(AlarmManager.class).cancel(wakeAtDeadline);
        wakeAtDeadline = null;
    }
    @Override public void onDestroy() { handler.removeCallbacks(expire); cancelDeadline(); super.onDestroy(); }
    @Override public IBinder onBind(Intent intent) { return null; }
}
