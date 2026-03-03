package services

import (
	"context"
	"errors"
	"time"
	"todo-backend/internal/models"
	"todo-backend/internal/repository"
)

var (
	ErrTodoNotFound      = errors.New("todo not found")
	ErrTodoNotAuthorized = errors.New("not authorized to access this todo")
)

type TodoService struct {
	todoRepo *repository.TodoRepo
}

func NewTodoService(todoRepo *repository.TodoRepo) *TodoService {
	return &TodoService{
		todoRepo: todoRepo,
	}
}

func (s *TodoService) Create(ctx context.Context, userID int64, input models.CreateTodoInput) (*models.Todo, error) {
	todo := &models.Todo{
		UserID:      userID,
		Title:       input.Title,
		Description: input.Description,
		Completed:   false,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := s.todoRepo.Create(ctx, todo); err != nil {
		return nil, err
	}

	return todo, nil
}

func (s *TodoService) GetByID(ctx context.Context, userID, todoID int64) (*models.Todo, error) {
	todo, err := s.todoRepo.GetByID(ctx, todoID, userID)
	if err != nil {
		return nil, ErrTodoNotFound
	}

	if todo.UserID != userID {
		return nil, ErrTodoNotAuthorized
	}

	return todo, nil
}

func (s *TodoService) GetAll(ctx context.Context, userID int64) ([]models.Todo, error) {
	return s.todoRepo.GetAll(ctx, userID)
}

func (s *TodoService) Update(ctx context.Context, userID, todoID int64, input models.UpdateTodoInput) (*models.Todo, error) {
	todo, err := s.GetByID(ctx, userID, todoID)
	if err != nil {
		return nil, err
	}

	if input.Title != "" {
		todo.Title = input.Title
	}
	if input.Description != "" {
		todo.Description = input.Description
	}
	if input.Completed != nil {
		todo.Completed = *input.Completed
	}

	if err := s.todoRepo.Update(ctx, todo); err != nil {
		return nil, err
	}

	return todo, nil
}

func (s *TodoService) Delete(ctx context.Context, userID, todoID int64) error {
	_, err := s.GetByID(ctx, userID, todoID)
	if err != nil {
		return err
	}

	return s.todoRepo.Delete(ctx, todoID, userID)
}

func (s *TodoService) ToggleComplete(ctx context.Context, userID, todoID int64) (*models.Todo, error) {
	todo, err := s.GetByID(ctx, userID, todoID)
	if err != nil {
		return nil, err
	}

	todo.Completed = !todo.Completed

	if err := s.todoRepo.Update(ctx, todo); err != nil {
		return nil, err
	}

	return todo, nil
}
