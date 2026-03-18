import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../logic/workout_provider.dart';

class WorkoutSetupScreen extends StatefulWidget {
  @override
  _WorkoutSetupScreenState createState() => _WorkoutSetupScreenState();
}

class _WorkoutSetupScreenState extends State<WorkoutSetupScreen> {
  int _currentStep = 0;
  int _daysPerWeek = 3;
  
  // Conceptual implementation of the setup wizard
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFF050505),
      appBar: AppBar(
        title: Text("SETUP DE TREINO", style: TextStyle(fontFamily: 'Anton', letterSpacing: 2)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: Stepper(
        type: StepperType.horizontal,
        currentStep: _currentStep,
        onStepContinue: () {
          if (_currentStep < 2) setState(() => _currentStep++);
        },
        onStepCancel: () {
          if (_currentStep > 0) setState(() => _currentStep--);
        },
        steps: [
          Step(
            title: Text("Frequência"),
            content: _buildFrequencyStep(),
            isActive: _currentStep >= 0,
          ),
          Step(
            title: Text("Divisão"),
            content: _buildSplitStep(),
            isActive: _currentStep >= 1,
          ),
          Step(
            title: Text("Exercícios"),
            content: _buildExercisesStep(),
            isActive: _currentStep >= 2,
          ),
        ],
      ),
    );
  }

  Widget _buildFrequencyStep() {
    return Column(
      children: [
        Text("Quantos dias por semana?", style: TextStyle(color: Colors.white70)),
        Slider(
          value: _daysPerWeek.toDouble(),
          min: 1,
          max: 7,
          divisions: 6,
          label: _daysPerWeek.toString(),
          onChanged: (v) => setState(() => _daysPerWeek = v.toInt()),
        ),
      ],
    );
  }

  Widget _buildSplitStep() {
    return Text("Defina seus grupos musculares por dia...", style: TextStyle(color: Colors.white70));
  }

  Widget _buildExercisesStep() {
    return Text("Adicione exercícios à sua biblioteca...", style: TextStyle(color: Colors.white70));
  }
}
