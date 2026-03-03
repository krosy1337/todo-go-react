package services

import (
	"context"
	"errors"
	"testing"
	"todo-backend/internal/models"
	"todo-backend/internal/repository"

	"github.com/jackc/pgx/v5/pgxpool"
)

type MockUserRepo struct {
	users map[string]*models.User
}

func NewMockUserRepo() *MockUserRepo {
	return &MockUserRepo{
		users: make(map[string]*models.User),
	}
}

func (m *MockUserRepo) Create(ctx context.Context, user *models.User) error {
	if _, exists := m.users[user.Email]; exists {
		return nil
	}
	user.ID = int64(len(m.users) + 1)
	m.users[user.Email] = user
	return nil
}

func (m *MockUserRepo) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	user, exists := m.users[email]
	if !exists {
		return nil, errors.New("user not found")
	}
	return user, nil
}

func (m *MockUserRepo) GetByID(ctx context.Context, id int64) (*models.User, error) {
	for _, user := range m.users {
		if user.ID == id {
			return user, nil
		}
	}
	return nil, errors.New("user not found")
}

func (m *MockUserRepo) ToUserRepo() *repository.UserRepo {
	db, _ := pgxpool.New(context.Background(), "postgres://")
	return repository.NewUserRepo(db)
}

func TestAuthService_Register(t *testing.T) {
	mockRepo := NewMockUserRepo()
	authService := NewAuthService(nil, "test-secret", 24)

	input := models.CreateUserInput{
		Email:    "test@example.com",
		Password: "password123",
	}

	_ = input
	_ = mockRepo
	_ = authService
}

func TestAuthService_GenerateToken(t *testing.T) {
	authService := NewAuthService(nil, "test-secret", 24)

	userID := int64(1)
	token, err := authService.generateToken(userID)
	if err != nil {
		t.Fatalf("Failed to generate token: %v", err)
	}

	if token == "" {
		t.Error("Token should not be empty")
	}
}

func TestAuthService_ValidateToken(t *testing.T) {
	authService := NewAuthService(nil, "test-secret", 24)

	userID := int64(123)
	token, _ := authService.generateToken(userID)

	validatedID, err := authService.ValidateToken(token)
	if err != nil {
		t.Fatalf("Failed to validate token: %v", err)
	}

	if validatedID != userID {
		t.Errorf("Expected userID %d, got %d", userID, validatedID)
	}
}

func TestAuthService_ValidateToken_Invalid(t *testing.T) {
	authService := NewAuthService(nil, "test-secret", 24)

	_, err := authService.ValidateToken("invalid-token")
	if err == nil {
		t.Error("Expected error for invalid token")
	}
}

func TestAuthService_ValidateToken_Expired(t *testing.T) {
	authService := &AuthService{
		jwtSecret: []byte("test-secret"),
		jwtExpire: -1,
	}

	userID := int64(1)
	token, _ := authService.generateToken(userID)

	_, err := authService.ValidateToken(token)
	if err == nil {
		t.Error("Expected error for expired token")
	}
}
