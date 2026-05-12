<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $query = Task::query();

        if ($request->has('search') && $request->search != '') {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255|unique:tasks,title',
            'description' => 'nullable|string'
        ]);

        $task = Task::create($request->all());

        return response()->json($task, 201);
    }

    public function update(Request $request, $id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json(['message' => 'Task not found'], 404);
        }

        if ($task->is_completed) {
            return response()->json(['message' => 'Tugas yang sudah selesai tidak bisa diedit.'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255|unique:tasks,title,' . $id,
            'description' => 'nullable|string'
        ]);

        $task->title = $request->title;
        $task->description = $request->description;
        $task->save();

        return response()->json($task);
    }
    
    public function complete($id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json(['message' => 'Task not found'], 404);
        }

        if ($task->is_completed) {
            return response()->json(['message' => 'Tugas sudah dalam status selesai.'], 403);
        }

        $task->is_completed = true;
        $task->save();

        return response()->json($task);
    }

    public function destroy($id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json(['message' => 'Task not found'], 404);
        }

        if ($task->is_completed) {
            return response()->json(['message' => 'Tugas yang sudah selesai tidak bisa dihapus.'], 403);
        }

        $task->delete();

        return response()->json(['message' => 'Task deleted successfully']);
    }
}
