import 'package:flutter/foundation.dart';
import 'dart:math';

enum DeadlineUnit { days, weeks, months, years }

class QuestStep {
  final String id;
  final String title;
  final double xpReward;
  bool isCompleted;

  QuestStep({
    required this.id,
    required this.title,
    required this.xpReward,
    this.isCompleted = false,
  });
}

class QuestMasterModel {
  final String id;
  final String title;
  final int deadlineValue;
  final DeadlineUnit deadlineUnit;
  final DateTime createdAt;
  final List<QuestStep> steps;
  final double finalBonusXP;
  final String category;
  bool isCompleted;

  QuestMasterModel({
    required this.id,
    required this.title,
    required this.deadlineValue,
    required this.deadlineUnit,
    required this.createdAt,
    required this.steps,
    required this.finalBonusXP,
    required this.category,
    this.isCompleted = false,
  });

  double get totalXp => steps.fold(0.0, (sum, s) => sum + s.xpReward) + finalBonusXP;
  double get progress => steps.isEmpty ? 0 : steps.where((s) => s.isCompleted).length / steps.length;
}

class QuestProvider with ChangeNotifier {
  final List<QuestMasterModel?> _activeQuests = [null, null, null];
  double _potentialXp = 0;
  double _evolutionXp = 0;

  List<QuestMasterModel?> get activeQuests => _activeQuests;
  double get potentialXp => _potentialXp;
  double get evolutionXp => _evolutionXp;

  void addQuest(QuestMasterModel quest) {
    int emptySlot = _activeQuests.indexOf(null);
    if (emptySlot == -1) {
      throw Exception("Limite de Slots: Você pode ter no máximo 3 missões ativas.");
    }

    _activeQuests[emptySlot] = quest;
    _potentialXp += quest.totalXp;
    notifyListeners();
  }

  void completeStep(String questId, String stepId) {
    final questIndex = _activeQuests.indexWhere((q) => q?.id == questId);
    if (questIndex == -1) return;

    final quest = _activeQuests[questIndex]!;
    final stepIndex = quest.steps.indexWhere((s) => s.id == stepId);
    if (stepIndex == -1 || quest.steps[stepIndex].isCompleted) return;

    final step = quest.steps[stepIndex];
    step.isCompleted = true;
    
    _potentialXp -= step.xpReward;
    _evolutionXp += step.xpReward;

    if (quest.steps.every((s) => s.isCompleted)) {
      _potentialXp -= quest.finalBonusXP;
      _evolutionXp += quest.finalBonusXP;
      quest.isCompleted = true;
    }

    notifyListeners();
  }

  void abandonQuest(String questId) {
    final index = _activeQuests.indexWhere((q) => q?.id == questId);
    if (index != -1) {
      final quest = _activeQuests[index]!;
      final remainingXp = quest.steps.where((s) => !s.isCompleted).fold(0.0, (sum, s) => sum + s.xpReward) + 
                          (quest.isCompleted ? 0 : quest.finalBonusXP);
      
      _potentialXp -= remainingXp;
      _activeQuests[index] = null;
      notifyListeners();
    }
  }
}
