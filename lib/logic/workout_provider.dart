import 'package:flutter/foundation.dart';
import 'dart:math';

class WorkoutLog {
  final DateTime timestamp;
  final List<Map<String, double>> sets; // [{'reps': 10, 'weight': 80}]
  final double totalVolume;

  WorkoutLog({
    required this.timestamp,
    required this.sets,
    required this.totalVolume,
  });
}

class Exercise {
  final String id;
  final String name;
  final int targetReps;
  final int targetSets;
  double currentWeight;
  final bool isBodyweight;
  final List<WorkoutLog> history;

  Exercise({
    required this.id,
    required this.name,
    required this.targetReps,
    required this.targetSets,
    required this.currentWeight,
    required this.isBodyweight,
    required this.history,
  });
}

class MuscleGroup {
  final String id;
  final String name;
  final List<Exercise> exercises;

  MuscleGroup({
    required this.id,
    required this.name,
    required this.exercises,
  });
}

class WorkoutDay {
  final String id;
  final String dayName;
  final List<MuscleGroup> muscleGroups;

  WorkoutDay({
    required this.id,
    required this.dayName,
    required this.muscleGroups,
  });
}

class WorkoutRoutine {
  final int daysPerWeek;
  final List<WorkoutDay> workoutDays;

  WorkoutRoutine({
    required this.daysPerWeek,
    required this.workoutDays,
  });
}

class WorkoutProvider with ChangeNotifier {
  WorkoutRoutine? _routine;
  WorkoutDay? _activeWorkout;
  Map<String, List<Map<String, double>>> _currentSessionLogs = {};

  WorkoutRoutine? get routine => _routine;
  WorkoutDay? get activeWorkout => _activeWorkout;

  void saveRoutine(WorkoutRoutine routine) {
    _routine = routine;
    notifyListeners();
  }

  void startWorkout(WorkoutDay day) {
    _activeWorkout = day;
    _currentSessionLogs = {};
    for (var mg in day.muscleGroups) {
      for (var ex in mg.exercises) {
        _currentSessionLogs[ex.id] = List.generate(
          ex.targetSets,
          (_) => {'reps': 0, 'weight': ex.isBodyweight ? 0 : ex.currentWeight},
        );
      }
    }
    notifyListeners();
  }

  void updateSet(String exerciseId, int setIndex, double reps, double weight) {
    if (_currentSessionLogs.containsKey(exerciseId)) {
      _currentSessionLogs[exerciseId]![setIndex] = {'reps': reps, 'weight': weight};
      notifyListeners();
    }
  }

  Map<String, dynamic> finishWorkout() {
    if (_activeWorkout == null || _routine == null) return {};

    bool progressDetected = false;
    double totalXpBonus = 0;

    // Logic to update history and detect overload
    for (var mg in _activeWorkout!.muscleGroups) {
      for (var ex in mg.exercises) {
        final sessionSets = _currentSessionLogs[ex.id];
        if (sessionSets == null) continue;

        double totalVolume = sessionSets.fold(0, (sum, set) => sum + (set['reps']! * (set['weight']! > 0 ? set['weight']! : 1)));
        
        double lastVolume = ex.history.isNotEmpty ? ex.history.last.totalVolume : 0;

        if (totalVolume > lastVolume && lastVolume > 0) {
          progressDetected = true;
          totalXpBonus += 50;
        }

        ex.history.add(WorkoutLog(
          timestamp: DateTime.now(),
          sets: sessionSets,
          totalVolume: totalVolume,
        ));
        
        if (sessionSets.isNotEmpty) {
          ex.currentWeight = sessionSets[0]['weight']!;
        }
      }
    }

    _activeWorkout = null;
    _currentSessionLogs = {};
    notifyListeners();

    return {
      'progressDetected': progressDetected,
      'xpBonus': totalXpBonus,
    };
  }
}
