<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ChildVaccine;
use Carbon\Carbon;

class ReminderController extends Controller
{
    // วัคซีนที่ครบกำหนดใน 7 วัน
    public function upcoming()
    {
        $today = Carbon::today();
        $next7days = Carbon::today()->addDays(7);

        $reminders = ChildVaccine::with(['child', 'vaccine'])
            ->where('status', 'pending')
            ->whereNotNull('next_due_date')
            ->whereBetween('next_due_date', [$today, $next7days])
            ->orderBy('next_due_date')
            ->get();

        return response()->json($reminders);
    }

    // วัคซีนที่เลยกำหนดแล้ว
    public function overdue()
    {
        $today = Carbon::today();

        $overdue = ChildVaccine::with(['child', 'vaccine'])
            ->where('status', 'pending')
            ->whereNotNull('next_due_date')
            ->where('next_due_date', '<', $today)
            ->orderBy('next_due_date')
            ->get();

        return response()->json($overdue);
    }

    // สรุปการแจ้งเตือนทั้งหมด
    public function summary()
    {
        $today = Carbon::today();
        $next7days = Carbon::today()->addDays(7);

        $upcoming = ChildVaccine::with(['child', 'vaccine'])
            ->where('status', 'pending')
            ->whereNotNull('next_due_date')
            ->whereBetween('next_due_date', [$today, $next7days])
            ->orderBy('next_due_date')
            ->get();

        $overdue = ChildVaccine::with(['child', 'vaccine'])
            ->where('status', 'pending')
            ->whereNotNull('next_due_date')
            ->where('next_due_date', '<', $today)
            ->orderBy('next_due_date')
            ->get();

        return response()->json([
            'upcoming' => $upcoming,
            'overdue'  => $overdue,
            'total'    => $upcoming->count() + $overdue->count(),
        ]);
    }
}