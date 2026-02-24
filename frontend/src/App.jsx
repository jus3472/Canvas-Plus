import Header from "./components/Header.jsx";
import CourseGrid from "./components/CourseGrid.jsx";
import TodoPanel from "./components/TodoPanel.jsx";
import MiniCalendar from "./components/MiniCalendar.jsx";
import { courses, todos } from "./mockData.js";

export default function App() {
  return (
    <div className="app">
      <Header studentName="Justin Jiang" />

      <main className="container">
        <section className="top">
          <CourseGrid courses={courses} />
          <TodoPanel todos={todos} />
        </section>

        <section className="bottom">
          <MiniCalendar todos={todos} />
        </section>
      </main>
    </div>
  );
}