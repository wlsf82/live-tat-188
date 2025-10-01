const API_URL = Cypress.env("apiUrl") || "http://localhost:3000/api";
const TODOS_ENDPOINT = `${API_URL}/todos`;

const initialTodos = [
	{ id: 1, title: "Buy milk", completed: false },
	{ id: 2, title: "Book dentist appointment", completed: true },
];

describe("TODOs CRUD", () => {
	let todos;

	beforeEach(() => {
		todos = [...initialTodos];

		cy.intercept("GET", TODOS_ENDPOINT, (req) => {
			req.reply({
				statusCode: 200,
				body: todos,
			});
		}).as("getTodos");

		cy.intercept("POST", TODOS_ENDPOINT, (req) => {
			const nextId = todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
			const newTodo = {
				id: nextId,
				completed: false,
				...req.body,
			};

			todos.push(newTodo);

			req.reply({
				statusCode: 201,
				body: newTodo,
			});
		}).as("createTodo");

				cy.intercept("PATCH", `${TODOS_ENDPOINT}/**`, (req) => {
					const todoId = Number(req.url.split("/").pop().split("?")[0]);

			todos = todos.map((todo) =>
				todo.id === todoId
					? {
							...todo,
							...req.body,
						}
					: todo
			);

			const updatedTodo = todos.find((todo) => todo.id === todoId);

			req.reply({
				statusCode: 200,
				body: updatedTodo,
			});
		}).as("updateTodo");

				cy.intercept("DELETE", `${TODOS_ENDPOINT}/**`, (req) => {
					const todoId = Number(req.url.split("/").pop().split("?")[0]);

			todos = todos.filter((todo) => todo.id !== todoId);

			req.reply({
				statusCode: 204,
				body: {},
			});
		}).as("deleteTodo");

		// Arrange
		cy.visit("/");

		cy.wait("@getTodos");
	});

	it("lists existing TODOs", () => {
		// Assert
		cy.get('[data-testid="todo-item"]').should("have.length", initialTodos.length);

		initialTodos.forEach(({ title }) => {
			cy.contains('[data-testid="todo-item"]', title).should("be.visible");
		});
	});

	it("creates a TODO", () => {
		const newTitle = "Learn Cypress";

		// Arrange
		cy.get('[data-testid="todo-input"]').should("be.visible");

		// Act
		cy.get('[data-testid="todo-input"]').type(newTitle);
		cy.get('[data-testid="add-todo-button"]').click();

		// Assert
		cy.wait("@createTodo").then(({ response: { statusCode, body } }) => {
			expect(statusCode).to.eq(201);
			expect(body.title).to.eq(newTitle);
		});

		cy.get('[data-testid="todo-item"]').should(
			"have.length",
			initialTodos.length + 1
		);
		cy.contains('[data-testid="todo-item"]', newTitle).should("be.visible");
	});

	it("updates a TODO title", () => {
		const originalTitle = initialTodos[0].title;
		const updatedTitle = "Buy milk and bread";

		// Arrange
		cy.contains('[data-testid="todo-item"]', originalTitle)
			.should("be.visible")
			.within(() => {
				cy.get('[data-testid="edit-todo-button"]').click();
			});

		// Act
		cy.get('[data-testid="todo-edit-input"]').clear().type(updatedTitle);
		cy.get('[data-testid="save-todo-button"]').click();

		// Assert
		cy.wait("@updateTodo").then(({ response: { statusCode, body } }) => {
			expect(statusCode).to.eq(200);
			expect(body.title).to.eq(updatedTitle);
		});

		cy.contains('[data-testid="todo-item"]', updatedTitle).should("be.visible");
	});

	it("deletes a TODO", () => {
		const titleToDelete = initialTodos[0].title;

		// Arrange
		cy.get('[data-testid="todo-item"]').should("have.length", initialTodos.length);
		cy.contains('[data-testid="todo-item"]', titleToDelete)
			.should("be.visible")
			.within(() => {
				cy.get('[data-testid="delete-todo-button"]').click();
			});

		// Act & Assert
		cy.wait("@deleteTodo").then(({ response: { statusCode } }) => {
			expect(statusCode).to.eq(204);
		});

		cy.get('[data-testid="todo-item"]').should(
			"have.length",
			initialTodos.length - 1
		);

		cy.contains('[data-testid="todo-item"]', titleToDelete).should("not.exist");
	});
});
