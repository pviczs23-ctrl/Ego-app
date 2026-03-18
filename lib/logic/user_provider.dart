import 'dart:math';
import 'package:flutter/foundation.dart';

enum AttributeCategory {
  disciplina,
  conhecimento,
  saude,
  fisica,
  custom,
  potencial,
  evolucao
}

class UserProvider with ChangeNotifier {
  Map<AttributeCategory, double> _currentXP = {
    AttributeCategory.disciplina: 0,
    AttributeCategory.conhecimento: 0,
    AttributeCategory.saude: 0,
    AttributeCategory.fisica: 0,
    AttributeCategory.custom: 0,
  };

  Map<AttributeCategory, int> _currentLevels = {
    AttributeCategory.disciplina: 1,
    AttributeCategory.conhecimento: 1,
    AttributeCategory.saude: 1,
    AttributeCategory.fisica: 1,
    AttributeCategory.custom: 1,
  };

  int _accountLevel = 1;

  // Getters
  Map<AttributeCategory, double> get currentXP => _currentXP;
  Map<AttributeCategory, int> get currentLevels => _currentLevels;
  int get accountLevel => _accountLevel;

  /// Fórmula de Nível de Atributo: XP Necessário = 100 * (L^1.5)
  double getXpRequired(int level) {
    return 100 * pow(level, 1.5);
  }

  /// Progresso do Atributo Gargalo (0.0 a 1.0)
  double get progressToNextAccountLevel {
    // O nível de conta é o menor nível entre os 5 pilares
    final basePillars = [
      AttributeCategory.disciplina,
      AttributeCategory.conhecimento,
      AttributeCategory.saude,
      AttributeCategory.fisica,
      AttributeCategory.custom,
    ];

    // Encontrar o atributo que define o gargalo
    AttributeCategory bottleneck = basePillars.reduce((a, b) {
      if (_currentLevels[a]! < _currentLevels[b]!) return a;
      if (_currentLevels[a]! > _currentLevels[b]!) return b;
      // Se níveis iguais, o que tem menos XP relativo é o gargalo
      double progA = _currentXP[a]! / getXpRequired(_currentLevels[a]!);
      double progB = _currentXP[b]! / getXpRequired(_currentLevels[b]!);
      return progA < progB ? a : b;
    });

    return _currentXP[bottleneck]! / getXpRequired(_currentLevels[bottleneck]!);
  }

  double get potencial => 100 * (1 - progressToNextAccountLevel);
  double get evolucao => 100 - potencial;

  /// Método Principal de Distribuição de XP
  void awardXP(double baseXP, AttributeCategory category, {bool isQuestMaster = false}) {
    if (baseXP <= 0) return;

    bool levelUpOccurred = false;

    // 1. Aplicar XP ao Atributo Alvo
    _applyXPToAttribute(category, baseXP);

    // 2. Aplicar XP de Disciplina (Regra de Balanceamento)
    // Nota: No Flutter, você passaria a dificuldade para ajustar esses pesos
    // Aqui implementamos a lógica base
    if (!isQuestMaster) {
      // Exemplo: Assumindo peso médio (30%) se não for Quest Master
      _applyXPToAttribute(AttributeCategory.disciplina, baseXP * 0.3);
    } else {
      // Quest Master: Bônus direto para a Evolução (aplicado ao gargalo para forçar subida)
      _applyXPToAttribute(_getBottleneckCategory(), baseXP);
    }

    // 3. Verificar Nível de Conta (Regra do Gargalo)
    int newAccountLevel = _calculateAccountLevel();
    if (newAccountLevel > _accountLevel) {
      _accountLevel = newAccountLevel;
      levelUpOccurred = true;
      // Aqui você dispararia a animação de "Reset de Ciclo" no UI
    }

    notifyListeners();
  }

  void _applyXPToAttribute(AttributeCategory cat, double amount) {
    if (!_currentXP.containsKey(cat)) return;

    _currentXP[cat] = _currentXP[cat]! + amount;
    
    int level = _currentLevels[cat]!;
    double req = getXpRequired(level);

    while (_currentXP[cat]! >= req) {
      _currentXP[cat] = _currentXP[cat]! - req;
      _currentLevels[cat] = _currentLevels[cat]! + 1;
      level = _currentLevels[cat]!;
      req = getXpRequired(level);
    }
  }

  AttributeCategory _getBottleneckCategory() {
    final basePillars = [
      AttributeCategory.disciplina,
      AttributeCategory.conhecimento,
      AttributeCategory.saude,
      AttributeCategory.fisica,
      AttributeCategory.custom,
    ];
    return basePillars.reduce((a, b) {
      if (_currentLevels[a]! < _currentLevels[b]!) return a;
      if (_currentLevels[a]! > _currentLevels[b]!) return b;
      double progA = _currentXP[a]! / getXpRequired(_currentLevels[a]!);
      double progB = _currentXP[b]! / getXpRequired(_currentLevels[b]!);
      return progA < progB ? a : b;
    });
  }

  int _calculateAccountLevel() {
    return _currentLevels.values.reduce(min);
  }

  /// Retorna os 7 valores para o Gráfico Hexagonal (Normalizados 0-100)
  Map<AttributeCategory, double> getRadarValues() {
    return {
      AttributeCategory.disciplina: min(100.0, _currentLevels[AttributeCategory.disciplina]!.toDouble()),
      AttributeCategory.conhecimento: min(100.0, _currentLevels[AttributeCategory.conhecimento]!.toDouble()),
      AttributeCategory.saude: min(100.0, _currentLevels[AttributeCategory.saude]!.toDouble()),
      AttributeCategory.fisica: min(100.0, _currentLevels[AttributeCategory.fisica]!.toDouble()),
      AttributeCategory.custom: min(100.0, _currentLevels[AttributeCategory.custom]!.toDouble()),
      AttributeCategory.potencial: potencial,
      AttributeCategory.evolucao: evolucao,
    };
  }
}
