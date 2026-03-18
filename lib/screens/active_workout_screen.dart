import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../logic/workout_provider.dart';

class ActiveWorkoutScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<WorkoutProvider>(context);
    final workout = provider.activeWorkout;

    if (workout == null) return Container();

    return Scaffold(
      backgroundColor: Color(0xFF050505),
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 120,
            flexibleSpace: FlexibleSpaceBar(
              title: Text(workout.dayName, style: TextStyle(fontFamily: 'Anton')),
              background: Container(color: Colors.white.withOpacity(0.05)),
            ),
          ),
          SliverList(
            delegate: SliverChildBuilderDelegate(
              (context, index) {
                // Render muscle groups and exercises
                return _buildExerciseCard(context);
              },
              childCount: 1,
            ),
          ),
        ],
      ),
      bottomNavigationBar: _buildBottomBar(context, provider),
    );
  }

  Widget _buildExerciseCard(BuildContext context) {
    return Card(
      color: Colors.white.withOpacity(0.05),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      margin: EdgeInsets.all(16),
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text("PULL-UPS", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
            SizedBox(height: 12),
            // Inputs for Reps/Weight
            Row(
              children: [
                Expanded(child: TextField(decoration: InputDecoration(labelText: "Reps"))),
                SizedBox(width: 16),
                Expanded(child: TextField(decoration: InputDecoration(labelText: "Peso (kg)"))),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildBottomBar(BuildContext context, WorkoutProvider provider) {
    return Container(
      padding: EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.black,
        border: Border(top: BorderSide(color: Colors.white10)),
      ),
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: Colors.white,
          foregroundColor: Colors.black,
          minimumSize: Size(double.infinity, 56),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        ),
        onPressed: () => provider.finishWorkout(),
        child: Text("FINALIZAR TREINO", style: TextStyle(fontWeight: FontWeight.bold)),
      ),
    );
  }
}
