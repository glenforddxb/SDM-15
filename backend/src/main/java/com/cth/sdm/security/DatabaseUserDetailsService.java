package com.cth.sdm.security;

import com.cth.sdm.domain.User;
import com.cth.sdm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
@RequiredArgsConstructor
public class DatabaseUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        // Assign generic role authority for compatibility - further RBAC mapped during Auth logic
        String authRole = "ROLE_USER";
        if ("admin".equalsIgnoreCase(username)) {
            authRole = "ROLE_ADMIN";
        } else if ("maker".equalsIgnoreCase(username)) {
            authRole = "ROLE_MAKER";
        } else if ("checker".equalsIgnoreCase(username)) {
            authRole = "ROLE_CHECKER";
        } else if ("approver".equalsIgnoreCase(username)) {
            authRole = "ROLE_APPROVER";
        } else if ("auditor".equalsIgnoreCase(username)) {
            authRole = "ROLE_AUDITOR";
        }

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPasswordHash(),
                user.getActive() && !user.getLocked(),
                true,
                true,
                true,
                Collections.singletonList(new SimpleGrantedAuthority(authRole))
        );
    }
}
