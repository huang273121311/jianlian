package cn.jianlian.workout;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.*;

final class WorkoutState {
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("training", Context.MODE_PRIVATE); }
    static synchronized JSONObject snapshot(Context c) {
        try { return new JSONObject(prefs(c).getString("snapshot", "{\"revision\":0,\"workout\":null}")); }
        catch (JSONException e) { throw new IllegalStateException(e); }
    }
    static synchronized int replace(Context c, int revision, String source) {
        JSONObject state = snapshot(c);
        if (state.optInt("revision") != revision) return -1;
        if (String.valueOf(state.opt("workout")).equals(source)) return revision;
        try {
            Object workout = "null".equals(source) ? JSONObject.NULL : new JSONObject(source);
            state.put("workout", workout).put("revision", revision + 1);
            return prefs(c).edit().putString("snapshot", state.toString()).commit() ? revision + 1 : -1;
        } catch (JSONException e) { return -1; }
    }
    static int[] next(JSONObject workout, int startExercise, int startSet) throws JSONException {
        JSONArray exercises = workout.getJSONArray("exercises");
        int[] first = null;
        for (int i = 0; i < exercises.length(); i++) {
            JSONArray rows = exercises.getJSONObject(i).getJSONArray("rows");
            for (int j = 0; j < rows.length(); j++) {
                JSONObject row = rows.getJSONObject(j);
                if (row.optBoolean("done") || row.optBoolean("skipped")) continue;
                if (first == null) first = new int[]{i, j};
                if (i > startExercise || i == startExercise && j >= startSet) return new int[]{i,j};
            }
        }
        return first;
    }
    static int[] current(JSONObject workout) throws JSONException {
        JSONObject cursor = workout.optJSONObject("cursor");
        if (cursor != null) {
            int i = cursor.optInt("index",-1), j = cursor.optInt("set",-1);
            JSONObject ex = workout.getJSONArray("exercises").optJSONObject(i);
            JSONObject row = ex == null ? null : ex.getJSONArray("rows").optJSONObject(j);
            if (row != null && !row.optBoolean("done") && !row.optBoolean("skipped")) return new int[]{i,j};
        }
        return next(workout, 0, 0);
    }
    static boolean valid(JSONObject row) {
        double kg = row.optDouble("weight"), reps = row.optDouble("reps"), rpe = row.optDouble("rpe");
        return kg >= 0 && kg <= 1000 && reps >= 1 && reps <= 200 && reps == Math.floor(reps)
                && (row.isNull("rpe") || rpe >= 1 && rpe <= 10);
    }
    static long deadline(JSONObject workout) {
        JSONObject rest = workout.optJSONObject("restTimer");
        return rest == null ? 0 : rest.optLong("end");
    }
    static synchronized boolean apply(Context c, String command, int expected, long now) throws JSONException {
        JSONObject state = snapshot(c), workout = state.optJSONObject("workout");
        if (workout == null || expected != state.optInt("revision")) return false;
        return change(workout, command, now) && replace(c, expected, workout.toString()) >= 0;
    }
    static boolean change(JSONObject workout, String command, long now) throws JSONException {
        long end = deadline(workout);
        if ("complete".equals(command)) {
            int[] at = current(workout);
            if (at == null || end > now) return false;
            JSONObject exercise = workout.getJSONArray("exercises").getJSONObject(at[0]);
            JSONObject row = exercise.getJSONArray("rows").getJSONObject(at[1]);
            if (!valid(row)) return false;
            row.put("done", true).put("changed", false).put("skipped", false)
                    .put("confirmedValues", new JSONObject().put("weight", row.get("weight")).put("reps",row.get("reps")));
            int[] following = next(workout, at[0], at[1]+1);
            workout.put("cursor", following == null ? JSONObject.NULL : new JSONObject().put("index",following[0]).put("set",following[1]));
            int seconds = exercise.optInt("rest",90);
            workout.remove("restTimer");
            if (following != null && seconds > 0)
                workout.put("restTimer", new JSONObject().put("index",at[0]).put("set",at[1]).put("remaining",seconds)
                        .put("end",now + seconds*1000L).put("paused",false));
        } else {
            if (end == 0 || (!"expired".equals(command) && end <= now)) return false;
            if ("skip".equals(command) || "expired".equals(command) && end <= now) workout.remove("restTimer");
            else if ("plus".equals(command) || "minus".equals(command)) {
                end = Math.min(now+7200000, end+("plus".equals(command) ? 15000 : -15000));
                if (end <= now) workout.remove("restTimer");
                else workout.getJSONObject("restTimer").put("end",end).put("remaining",(end-now+999)/1000);
            } else return false;
        }
        return true;
    }
}
