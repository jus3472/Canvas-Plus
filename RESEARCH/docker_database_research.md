Research Report
Using Docker as a Database for Our Canvas Redesign Project
Summary of Work

This week I spent time researching how Docker can be used to run a database for our project. Our team is building an improved version of the Canvas interface that includes a redesigned dashboard with both a calendar and to-do list, an inbox view for messages, and a preferences page where users can customize their dashboard layout.

Since these features will require storing information like tasks, events, messages, and user preferences, we need a database that everyone on the team can run easily during development. I looked into how Docker containers can be used to run databases such as PostgreSQL locally without needing to install the database directly on each developer’s machine. I read documentation, watched tutorials, and experimented with basic Docker commands to understand how this setup would work.

Motivation

The main reason I researched Docker is because we need a consistent way for everyone on the team to run the same database while developing the application. If everyone installs and configures their own database locally, it can lead to differences in versions, settings, or dependencies that make debugging harder.

Using Docker allows us to package the database into a container that can be started the same way on every machine. This makes the development environment much more predictable. Since our Canvas redesign will store user data like to-do items, calendar events, inbox messages, and user preferences, having a reliable and easy-to-run database setup will make development much smoother for the team.

Time Spent

~180 minutes researching Docker and how to run a database inside a container.

This time included:

Reading Docker documentation

Watching tutorials explaining how Docker containers work

Learning how to run a database container locally

Testing basic Docker commands to understand how containers are created and run

Results

The first thing I learned was how Docker containers work at a high level. A container is basically a lightweight environment that packages an application together with everything it needs to run. This means a database can run inside a container without needing to install it directly on the host machine.

I explored how to start a PostgreSQL database using Docker. A container can be launched with a command like this:

docker run --name canvas-db \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=canvas_app \
  -p 5432:5432 \
  -d postgres

This command creates a PostgreSQL container and exposes port 5432 so that other parts of the application can connect to the database. Environment variables are used to set up the database name, username, and password.

Another important concept I learned about is Docker volumes. Volumes allow database data to persist even if the container is stopped or restarted. Without volumes, the database would lose all stored information every time the container is removed. A volume can be attached like this:

docker run -v postgres-data:/var/lib/postgresql/data postgres

I also briefly looked into Docker Compose. Docker Compose allows multiple services to be started together using a configuration file. For example, our project could run both the backend server and the database at the same time using a single command like:

docker-compose up

Overall, this research helped me understand how Docker could simplify our development environment. Instead of each team member installing and configuring their own database, we could run the same containerized database setup across all machines. This should make development more consistent and reduce setup issues.

Sources

Docker Documentation
https://docs.docker.com/

Docker Getting Started Guide
https://docs.docker.com/get-started/

PostgreSQL Docker Image Documentation
https://hub.docker.com/_/postgres

Docker Tutorial for Beginners
https://www.youtube.com/watch?v=fqMOX6JJhGo