package handlers

import (
	"errors"
	"net/http"
	"strconv"
	"todo-backend/internal/models"
	"todo-backend/internal/services"

	"github.com/go-chi/chi/v5"
	"github.com/go-playground/validator/v10"
)

type TodoHandler struct {
	todoService *services.TodoService
	validate    *validator.Validate
}

func NewTodoHandler(todoService *services.TodoService) *TodoHandler {
	return &TodoHandler{
		todoService: todoService,
		validate:    validator.New(),
	}
}

func (h *TodoHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	todos, err := h.todoService.GetAll(r.Context(), userID)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Failed to get todos")
		return
	}

	if todos == nil {
		todos = []models.Todo{}
	}

	respondWithJSON(w, http.StatusOK, todos)
}

func (h *TodoHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	todoID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid todo ID")
		return
	}

	todo, err := h.todoService.GetByID(r.Context(), userID, todoID)
	if err != nil {
		if errors.Is(err, services.ErrTodoNotFound) {
			respondWithError(w, http.StatusNotFound, "Todo not found")
			return
		}
		respondWithError(w, http.StatusInternalServerError, "Failed to get todo")
		return
	}

	respondWithJSON(w, http.StatusOK, todo)
}

func (h *TodoHandler) Create(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	var input models.CreateTodoInput
	if err := decodeJSON(w, r, &input); err != nil {
		return
	}

	if err := h.validate.Struct(input); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid input: "+err.Error())
		return
	}

	todo, err := h.todoService.Create(r.Context(), userID, input)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Failed to create todo")
		return
	}

	respondWithJSON(w, http.StatusCreated, todo)
}

func (h *TodoHandler) Update(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	todoID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid todo ID")
		return
	}

	var input models.UpdateTodoInput
	if err := decodeJSON(w, r, &input); err != nil {
		return
	}

	if err := h.validate.Struct(input); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid input: "+err.Error())
		return
	}

	todo, err := h.todoService.Update(r.Context(), userID, todoID, input)
	if err != nil {
		if errors.Is(err, services.ErrTodoNotFound) {
			respondWithError(w, http.StatusNotFound, "Todo not found")
			return
		}
		respondWithError(w, http.StatusInternalServerError, "Failed to update todo")
		return
	}

	respondWithJSON(w, http.StatusOK, todo)
}

func (h *TodoHandler) Delete(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	todoID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid todo ID")
		return
	}

	if err := h.todoService.Delete(r.Context(), userID, todoID); err != nil {
		if errors.Is(err, services.ErrTodoNotFound) {
			respondWithError(w, http.StatusNotFound, "Todo not found")
			return
		}
		respondWithError(w, http.StatusInternalServerError, "Failed to delete todo")
		return
	}

	respondWithJSON(w, http.StatusNoContent, nil)
}

func (h *TodoHandler) ToggleComplete(w http.ResponseWriter, r *http.Request) {
	userID := getUserIDFromContext(r.Context())

	todoID, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid todo ID")
		return
	}

	todo, err := h.todoService.ToggleComplete(r.Context(), userID, todoID)
	if err != nil {
		if errors.Is(err, services.ErrTodoNotFound) {
			respondWithError(w, http.StatusNotFound, "Todo not found")
			return
		}
		respondWithError(w, http.StatusInternalServerError, "Failed to toggle todo status")
		return
	}

	respondWithJSON(w, http.StatusOK, todo)
}
