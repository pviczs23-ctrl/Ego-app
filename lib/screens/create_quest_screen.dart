import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../logic/quest_provider.dart';

class CreateQuestScreen extends StatefulWidget {
  @override
  _CreateQuestScreenState createState() => _CreateQuestScreenState();
}

class _CreateQuestScreenState extends State<CreateQuestScreen> {
  final _titleController = TextEditingController();
  final _bonusXpController = TextEditingController(text: "500");
  int _deadlineValue = 1;
  DeadlineUnit _deadlineUnit = DeadlineUnit.months;
  String _category = "fisica";
  
  List<Map<String, dynamic>> _steps = [
    {"title": "", "xp": "100"}
  ];

  void _addStep() {
    setState(() {
      _steps.add({"title": "", "xp": "100"});
    });
  }

  void _removeStep(int index) {
    if (_steps.length > 1) {
      setState(() {
        _steps.removeAt(index);
      });
    }
  }

  void _saveQuest() {
    if (_titleController.text.isEmpty) return;
    
    final quest = QuestMasterModel(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      title: _titleController.text,
      deadlineValue: _deadlineValue,
      deadlineUnit: _deadlineUnit,
      createdAt: DateTime.now(),
      finalBonusXP: double.tryParse(_bonusXpController.text) ?? 0,
      category: _category,
      steps: _steps.map((s) => QuestStep(
        id: DateTime.now().millisecondsSinceEpoch.toString() + Random().nextInt(1000).toString(),
        title: s["title"],
        xpReward: double.tryParse(s["xp"]) ?? 0,
      )).toList(),
    );

    try {
      Provider.of<QuestProvider>(context, listen: false).addQuest(quest);
      Navigator.pop(context);
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString())),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFF050505),
      appBar: AppBar(
        title: Text("NOVA MISSÃO MASTER", style: TextStyle(fontFamily: 'Anton', letterSpacing: 2)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildLabel("TÍTULO DA MISSÃO"),
            TextField(
              controller: _titleController,
              style: TextStyle(color: Colors.white, fontSize: 20),
              decoration: _inputDecoration("Ex: Dominar Desenvolvimento Full-Stack"),
            ),
            SizedBox(height: 32),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildLabel("PRAZO"),
                      Row(
                        children: [
                          Container(
                            width: 60,
                            child: TextField(
                              keyboardType: TextInputType.number,
                              onChanged: (v) => _deadlineValue = int.tryParse(v) ?? 1,
                              decoration: _inputDecoration("1"),
                            ),
                          ),
                          SizedBox(width: 8),
                          Expanded(
                            child: DropdownButton<DeadlineUnit>(
                              value: _deadlineUnit,
                              isExpanded: true,
                              dropdownColor: Colors.black,
                              items: DeadlineUnit.values.map((u) => DropdownMenuItem(
                                value: u,
                                child: Text(u.name.toUpperCase(), style: TextStyle(color: Colors.white, fontSize: 12)),
                              )).toList(),
                              onChanged: (v) => setState(() => _deadlineUnit = v!),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildLabel("EIXO"),
                      DropdownButton<String>(
                        value: _category,
                        isExpanded: true,
                        dropdownColor: Colors.black,
                        items: ["fisica", "conhecimento", "disciplina", "saude"].map((c) => DropdownMenuItem(
                          value: c,
                          child: Text(c.toUpperCase(), style: TextStyle(color: Colors.white, fontSize: 12)),
                        )).toList(),
                        onChanged: (v) => setState(() => _category = v!),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            SizedBox(height: 32),
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                _buildLabel("PASSOS GRANULARES"),
                IconButton(icon: Icon(Icons.add, color: Color(0xFF00E5FF)), onPressed: _addStep),
              ],
            ),
            ..._steps.asMap().entries.map((entry) => _buildStepField(entry.key)).toList(),
            SizedBox(height: 32),
            _buildLabel("BÔNUS FINAL (BOSS XP)"),
            TextField(
              controller: _bonusXpController,
              keyboardType: TextInputType.number,
              decoration: _inputDecoration("500"),
            ),
            SizedBox(height: 48),
            ElevatedButton(
              onPressed: _saveQuest,
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(0xFF00E5FF),
                foregroundColor: Colors.black,
                minimumSize: Size(double.infinity, 60),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              ),
              child: Text("CRIAR MISSÃO", style: TextStyle(fontFamily: 'Anton', fontSize: 18)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStepField(int index) {
    return Padding(
      padding: EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Expanded(
            flex: 3,
            child: TextField(
              onChanged: (v) => _steps[index]["title"] = v,
              decoration: _inputDecoration("Nome do Passo"),
            ),
          ),
          SizedBox(width: 8),
          Expanded(
            flex: 1,
            child: TextField(
              keyboardType: TextInputType.number,
              onChanged: (v) => _steps[index]["xp"] = v,
              decoration: _inputDecoration("XP"),
            ),
          ),
          IconButton(icon: Icon(Icons.delete_outline, color: Colors.white24), onPressed: () => _removeStep(index)),
        ],
      ),
    );
  }

  Widget _buildLabel(String text) {
    return Padding(
      padding: EdgeInsets.only(bottom: 8),
      child: Text(text, style: TextStyle(color: Colors.white38, fontSize: 10, letterSpacing: 2)),
    );
  }

  InputDecoration _inputDecoration(String hint) {
    return InputDecoration(
      hintText: hint,
      hintStyle: TextStyle(color: Colors.white10),
      enabledBorder: UnderlineInputBorder(borderSide: BorderSide(color: Colors.white10)),
      focusedBorder: UnderlineInputBorder(borderSide: BorderSide(color: Color(0xFF00E5FF))),
    );
  }
}
