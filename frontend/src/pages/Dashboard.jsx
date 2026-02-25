import CourseGrid from "../components/CourseGrid.jsx";
import TodoPanel from "../components/TodoPanel.jsx";
import MiniCalendar from "../components/MiniCalendar.jsx";
import FeedbackPanel from "../components/FeedbackPanel.jsx";

export default function Dashboard({ courses, todos, feedback, onSelectCourse }) {
  return (
    <div className="dashboardLayout">
      <div className="dashboardColumn">
        <CourseGrid courses={courses} onSelectCourse={onSelectCourse} />
        <MiniCalendar todos={todos} />
      </div>

      <div className="dashboardColumn narrow">
        <TodoPanel todos={todos} />
        <FeedbackPanel feedback={feedback} />
      </div>
    </div>
  );
}
