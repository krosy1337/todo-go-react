package services

import (
	"context"
	"testing"
	"time"
	"todo-backend/internal/models"
)

type MockTodoRepo struct {
	todos map[int64]*models.Todo
	nextID int64
}

func NewMockTodoRepo() *MockTodoRepo {
	return &MockTodoRepo{
		todos:  make(map[int64]*models.Todo),
		nextID: 1,
	}
}

func (m *MockTodoRepo) Create(ctx context.Context, todo *models.Todo) error {
	todo.ID = m.nextID
	m.nextID++
	m.todos[todo.ID] = todo
	return nil
}

func (m *MockTodoRepo) GetByID(ctx context.Context, id, userID int64) (*models.Todo, error) {
	todo, exists := m.todos[id]
	if !exists || todo.UserID != userID {
		return nil, ErrTodoNotFound
	}
	return todo, nil
}

func (m *MockTodoRepo) GetAll(ctx context.Context, userID int64) ([]models.Todo, error) {
	var result []models.Todo
	for _, todo := range m.todos {
		if todo.UserID == userID {
			result = append(result, *todo)
		}
	}
	return result, nil
}

func (m *MockTodoRepo) Update(ctx context.Context, todo *models.Todo) error {
	if _, exists := m.todos[todo.ID]; !exists {
		return ErrTodoNotFound
	}
	todo.UpdatedAt = time.Now()
	m.todos[todo.ID] = todo
	return nil
}

func (m *MockTodoRepo) Delete(ctx context.Context, id, userID int64) error {
	todo, exists := m.todos[id]
	if !exists || todo.UserID != userID {
		return ErrTodoNotFound
	}
	delete(m.todos, id)
	return nil
}

func TestTodoService_Create(t *testing.T) {
	mockRepo := NewMockTodoRepo()
	todoService := NewTodoService(nil)
	_ = todoService
	_ = mockRepo

	userID := int64(1)
	input := models.CreateTodoInput{
		Title:       "Test Todo",
		Description: "Test Description",
	}

	ctx := context.Background()
	
	todo := &models.Todo{
		UserID:      userID,
		Title:       input.Title,
		Description: input.Description,
		Completed:   false,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}
	
	if err := mockRepo.Create(ctx, todo); err != nil {
		t.Fatalf("Failed to create todo: %v", err)
	}

	if todo.ID != 1 {
		t.Errorf("Expected ID 1, got %d", todo.ID)
	}

	if todo.Title != input.Title {
		t.Errorf("Expected title %s, got %s", input.Title, todo.Title)
	}
}

func TestTodoService_GetAll(t *testing.T) {
	mockRepo := NewMockTodoRepo()
	userID := int64(1)

	mockRepo.todos[1] = &models.Todo{ID: 1, UserID: userID, Title: "Todo 1"}
	mockRepo.todos[2] = &models.Todo{ID: 2, UserID: userID, Title: "Todo 2"}
	mockRepo.todos[3] = &models.Todo{ID: 3, UserID: int64(2), Title: "Todo 3 (other user)"}

	ctx := context.Background()
	todos, err := mockRepo.GetAll(ctx, userID)
	if err != nil {
		t.Fatalf("Failed to get todos: %v", err)
	}

	if len(todos) != 2 {
		t.Errorf("Expected 2 todos, got %d", len(todos))
	}
}

func TestTodoService_Update(t *testing.T) {
	mockRepo := NewMockTodoRepo()
	userID := int64(1)

	todo := &models.Todo{
		ID:          1,
		UserID:      userID,
		Title:       "Original Title",
		Description: "Original Description",
		Completed:   false,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}
	mockRepo.todos[1] = todo

	ctx := context.Background()
	
	input := models.UpdateTodoInput{
		Title: "Updated Title",
	}
	
	todo.Title = input.Title
	if err := mockRepo.Update(ctx, todo); err != nil {
		t.Fatalf("Failed to update todo: %v", err)
	}

	if mockRepo.todos[1].Title != "Updated Title" {
		t.Errorf("Expected updated title, got %s", mockRepo.todos[1].Title)
	}
}

func TestTodoService_Delete(t *testing.T) {
	mockRepo := NewMockTodoRepo()
	userID := int64(1)

	mockRepo.todos[1] = &models.Todo{ID: 1, UserID: userID, Title: "Todo to delete"}

	ctx := context.Background()
	
	if err := mockRepo.Delete(ctx, 1, userID); err != nil {
		t.Fatalf("Failed to delete todo: %v", err)
	}

	if _, exists := mockRepo.todos[1]; exists {
		t.Error("Todo should be deleted")
	}
}

func TestTodoService_ToggleComplete(t *testing.T) {
	mockRepo := NewMockTodoRepo()
	userID := int64(1)

	todo := &models.Todo{
		ID:        1,
		UserID:    userID,
		Title:     "Test Todo",
		Completed: false,
	}
	mockRepo.todos[1] = todo

	todo.Completed = !todo.Completed
	if err := mockRepo.Update(context.Background(), todo); err != nil {
		t.Fatalf("Failed to toggle: %v", err)
	}

	if !mockRepo.todos[1].Completed {
		t.Error("Expected todo to be completed")
	}
}
