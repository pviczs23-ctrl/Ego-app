import 'package:flutter/material.dart';
import '../logic/quest_provider.dart';

class QuestSlotCard extends StatelessWidget {
  final QuestMasterModel? quest;
  final VoidCallback onTap;

  const QuestSlotCard({Key? key, this.quest, required this.onTap}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 120,
        margin: EdgeInsets.only(bottom: 16),
        decoration: quest == null 
          ? _buildEmptyDecoration()
          : _buildQuestDecoration(),
        child: quest == null 
          ? _buildEmptyContent()
          : _buildQuestContent(),
      ),
    );
  }

  BoxDecoration _buildEmptyDecoration() {
    return BoxDecoration(
      borderRadius: BorderRadius.circular(20),
      border: Border.all(color: Colors.white10, width: 2, style: BorderStyle.solid), // Simplified dotted style in Flutter
    );
  }

  BoxDecoration _buildQuestDecoration() {
    return BoxDecoration(
      borderRadius: BorderRadius.circular(20),
      color: Colors.white.withOpacity(0.05),
      border: Border.all(color: Colors.white.withOpacity(0.1)),
    );
  }

  Widget _buildEmptyContent() {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(Icons.add_circle_outline, color: Color(0xFF00E5FF), size: 32),
        SizedBox(height: 8),
        Text(
          "SLOT LIVRE",
          style: TextStyle(
            color: Colors.white24,
            fontFamily: 'Anton',
            letterSpacing: 2,
            fontSize: 12,
          ),
        ),
      ],
    );
  }

  Widget _buildQuestContent() {
    return Padding(
      padding: EdgeInsets.all(20),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  quest!.category.toUpperCase(),
                  style: TextStyle(color: Color(0xFF00E5FF), fontSize: 10, letterSpacing: 1),
                ),
                SizedBox(height: 4),
                Text(
                  quest!.title,
                  style: TextStyle(color: Colors.white, fontSize: 18, fontFamily: 'Anton'),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                SizedBox(height: 8),
                Text(
                  "Faltam ${quest!.deadlineValue} ${quest!.deadlineUnit.name}",
                  style: TextStyle(color: Colors.white38, fontSize: 10),
                ),
              ],
            ),
          ),
          _buildCircularProgress(),
        ],
      ),
    );
  }

  Widget _buildCircularProgress() {
    return Container(
      width: 60,
      height: 60,
      child: Stack(
        children: [
          Center(
            child: CircularProgressIndicator(
              value: quest!.progress,
              backgroundColor: Colors.white10,
              valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF00E5FF)),
              strokeWidth: 4,
            ),
          ),
          Center(
            child: Text(
              "${(quest!.progress * 100).toInt()}%",
              style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }
}
