package storage

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

type LocalStore struct {
	baseDir string
}

func NewLocalStore(dir string) (*LocalStore, error) {
	if strings.TrimSpace(dir) == "" {
		return nil, errors.New("upload directory is required")
	}
	abs, err := filepath.Abs(dir)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(abs, 0o750); err != nil {
		return nil, err
	}
	return &LocalStore{baseDir: abs}, nil
}

func (s *LocalStore) BaseDir() string {
	return s.baseDir
}

func (s *LocalStore) SavePDF(data []byte) (string, error) {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	key := "cv-" + hex.EncodeToString(buf) + ".pdf"
	target, err := s.resolve(key)
	if err != nil {
		return "", err
	}
	if err := os.WriteFile(target, data, 0o640); err != nil {
		return "", err
	}
	return key, nil
}

func (s *LocalStore) SaveNamedKey(key string, data []byte) error {
	target, err := s.resolve(key)
	if err != nil {
		return err
	}
	return os.WriteFile(target, data, 0o640)
}

func (s *LocalStore) Read(key string) ([]byte, error) {
	target, err := s.resolve(key)
	if err != nil {
		return nil, err
	}
	return os.ReadFile(target)
}

func (s *LocalStore) Delete(key string) error {
	target, err := s.resolve(key)
	if err != nil {
		return err
	}
	err = os.Remove(target)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return err
}

func (s *LocalStore) resolve(key string) (string, error) {
	cleanKey := filepath.Base(key)
	if cleanKey != key || cleanKey == "." || cleanKey == ".." || strings.ContainsAny(key, `/\`) {
		return "", fmt.Errorf("invalid storage key")
	}
	full := filepath.Join(s.baseDir, cleanKey)
	rel, err := filepath.Rel(s.baseDir, full)
	if err != nil || strings.HasPrefix(rel, "..") {
		return "", fmt.Errorf("storage path escapes upload dir")
	}
	return full, nil
}
