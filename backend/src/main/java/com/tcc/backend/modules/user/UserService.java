package com.tcc.backend.modules.user;

import com.tcc.backend.common.exception.BusinessException;
import com.tcc.backend.common.exception.ResourceNotFoundException;
import com.tcc.backend.modules.user.dto.ChangePasswordRequest;
import com.tcc.backend.modules.user.dto.UpdateUserRequest;
import com.tcc.backend.modules.user.dto.UserResponse;
import com.tcc.backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityUtils securityUtils;

    public UserResponse getCurrentUser() {
        User user = securityUtils.getCurrentUser();
        return toResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(UpdateUserRequest request) {
        User user = securityUtils.getCurrentUser();

        if (request.getName() != null) user.setName(request.getName());
        if (request.getEmail() != null) {
            if (!user.getEmail().equals(request.getEmail())
                    && userRepository.existsByEmail(request.getEmail())) {
                throw new BusinessException("E-mail já está em uso");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getInstitution() != null) user.setInstitution(request.getInstitution());
        if (request.getCourse() != null) user.setCourse(request.getCourse());

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BusinessException("As senhas não coincidem");
        }

        User user = securityUtils.getCurrentUser();

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BusinessException("Senha atual incorreta");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public UserResponse findById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário", "id", id));
        return toResponse(user);
    }

    public UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .institution(user.getInstitution())
                .course(user.getCourse())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
