/**
 * pages/Dashboard.jsx — Main landing page after login
 *
 * Props:
 *  - courses        {Array}     Enrolled course list
 *  - todos          {Array}     Upcoming / overdue assignments
 *  - feedback       {Array}     Recent instructor feedback items
 *  - onSelectCourse {Function}  Navigates to /courses/:id when a course card is clicked
 *
 * Layout:
 *  Two-column CSS grid (defined by .dashboardLayout in styles.css):
 *    Left column  (wide)   → CourseGrid + MiniCalendar
 *    Right column (narrow) → TodoPanel  + FeedbackPanel
 *
 * This page is intentionally thin — it composes panels without owning
 * business logic so each panel can be tested independently.
 *
 */

import CourseGrid from "../components/CourseGrid.jsx";
import TodoPanel from "../components/TodoPanel.jsx";
import MiniCalendar from "../components/MiniCalendar.jsx";
import FeedbackPanel from "../components/FeedbackPanel.jsx";
import ExamsPanel from "../components/ExamsPanel.jsx";
import InfoCards from "../components/InfoCards.jsx";

export default function Dashboard({ courses, todos, feedback, exams, onSelectCourse }) {
  return (
    <div className="dashboardLayout">
      
      {/* Left Column*/}
      <div className="dashboardColumn">
        <CourseGrid courses={courses} onSelectCourse={onSelectCourse} />
        <MiniCalendar todos={todos} />
      </div>

      {/* Right Column*/}
      <div className="dashboardColumn narrow">
        <TodoPanel todos={todos} />
        <ExamsPanel exams={exams} />
        <FeedbackPanel feedback={feedback} />
        <InfoCards />
      </div>
    </div>
  );
}
