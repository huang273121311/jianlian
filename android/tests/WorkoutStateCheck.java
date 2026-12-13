package cn.jianlian.workout;

import org.json.JSONObject;

public class WorkoutStateCheck {
    private static void check(boolean result) { if (!result) throw new AssertionError(); }
    public static void main(String[] args) throws Exception {
        JSONObject w = new JSONObject("{exercises:[{rest:90,rows:[{weight:40,reps:8},{weight:40,reps:8}]},{rows:[{weight:null,reps:8}]}]}");
        check(WorkoutState.change(w,"complete",1000));
        check(WorkoutState.deadline(w)==91000 && WorkoutState.current(w)[1]==1);
        check(!WorkoutState.change(w,"complete",1200));
        check(WorkoutState.change(w,"minus",1500) && WorkoutState.deadline(w)==76000);
        check(WorkoutState.change(w,"plus",1600) && WorkoutState.deadline(w)==91000);
        check(!WorkoutState.change(w,"expired",2000));
        check(WorkoutState.change(w,"skip",2000) && WorkoutState.deadline(w)==0);
        check(WorkoutState.change(w,"complete",3000) && WorkoutState.current(w)[0]==1);
        check(!WorkoutState.change(w,"plus",94000));
        check(WorkoutState.change(w,"expired",94000));
        check(!WorkoutState.change(w,"complete",94000));
        w.getJSONArray("exercises").getJSONObject(1).getJSONArray("rows").getJSONObject(0).put("weight",0);
        check(WorkoutState.change(w,"complete",95000));
        check(WorkoutState.current(w)==null && WorkoutState.deadline(w)==0);
        System.out.println("PASS workout completion, rest +/-15, skip, expiry, missing weight and final set");
    }
}
