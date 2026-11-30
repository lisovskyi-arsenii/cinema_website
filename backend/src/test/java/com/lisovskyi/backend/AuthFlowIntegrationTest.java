package com.lisovskyi.backend;

import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import com.lisovskyi.backend.shared.security.jwt.JwtService;
import com.lisovskyi.backend.user.api.UserService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class AuthFlowIntegrationTest {

    private static final String ACCESS = "access_token";
    private static final String REFRESH = "refresh_token";
    private static final String PASSWORD = "S3cure-passw0rd";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private AuthenticationSuccessHandler googleLoginSuccessHandler;

    @Autowired
    private JwtService jwtService;

    @Test
    void register_setsBothTokenCookies_andMeReturnsTheUser() throws Exception {
        String email = uniqueEmail();

        MvcResult result = register(email)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(cookie().httpOnly(ACCESS, true))
                .andExpect(cookie().httpOnly(REFRESH, true))
                .andExpect(cookie().path(REFRESH, "/api/v1/auth"))
                .andReturn();

        mockMvc.perform(get("/api/v1/me").cookie(cookieOf(result, ACCESS)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.name").value("Viewer"));
    }

    @Test
    void register_secondLocalUser_succeeds() throws Exception {
        register(uniqueEmail()).andExpect(status().isCreated());
        register(uniqueEmail()).andExpect(status().isCreated());
    }

    @Test
    void register_withTakenEmailInAnotherCase_isConflict() throws Exception {
        String email = uniqueEmail();
        register(email).andExpect(status().isCreated());

        register(email.toUpperCase())
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void register_withInvalidBody_returnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\",\"name\":\"\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void login_isCaseInsensitiveOnEmail_andTheCookieAuthorizesProtectedEndpoints() throws Exception {
        String email = uniqueEmail();
        register(email).andExpect(status().isCreated());

        MvcResult result = login(email.toUpperCase(), PASSWORD)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andReturn();

        mockMvc.perform(get("/api/v1/bookings/me").cookie(cookieOf(result, ACCESS)))
                .andExpect(status().isOk());
    }

    @Test
    void login_withWrongPasswordOrUnknownEmail_givesTheSameAnswer() throws Exception {
        String email = uniqueEmail();
        register(email).andExpect(status().isCreated());

        for (ResultActions attempt : List.of(login(email, "wrong-password"), login(uniqueEmail(), PASSWORD))) {
            attempt.andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                    .andExpect(cookie().doesNotExist(ACCESS));
        }
    }

    @Test
    void login_withPasswordForGoogleAccount_isUnauthorized() throws Exception {
        TestViewers.Viewer viewer = TestViewers.register(userService);

        login(viewer.user().email(), PASSWORD)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void refresh_withRefreshCookie_issuesNewTokens() throws Exception {
        MvcResult registered = register(uniqueEmail()).andReturn();

        MvcResult refreshed = refresh(cookieOf(registered, REFRESH))
                .andExpect(status().isOk())
                .andExpect(cookie().exists(ACCESS))
                .andExpect(cookie().exists(REFRESH))
                .andReturn();

        mockMvc.perform(get("/api/v1/me").cookie(cookieOf(refreshed, ACCESS)))
                .andExpect(status().isOk());
    }

    @Test
    void refresh_withoutCookie_orWithAccessToken_isUnauthorized() throws Exception {
        MvcResult registered = register(uniqueEmail()).andReturn();

        mockMvc.perform(post("/api/v1/auth/refresh").with(csrf()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_REFRESH_TOKEN"));
        refresh(new Cookie(REFRESH, cookieOf(registered, ACCESS).getValue()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshToken_isNotAcceptedAsAccessToken() throws Exception {
        MvcResult registered = register(uniqueEmail()).andReturn();
        Cookie disguised = new Cookie(ACCESS, cookieOf(registered, REFRESH).getValue());

        mockMvc.perform(get("/api/v1/bookings/me").cookie(disguised))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidToken_isTreatedAsAnonymous() throws Exception {
        mockMvc.perform(get("/api/v1/me").cookie(new Cookie(ACCESS, "not-a-token")))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/movies").cookie(new Cookie(ACCESS, "not-a-token")))
                .andExpect(status().isOk());
    }

    @Test
    void googleLoginSuccess_issuesTokenCookies_andRedirectsToTheFrontend() throws Exception {
        TestViewers.Viewer viewer = TestViewers.register(userService);
        SecurityOidcUser principal = new SecurityOidcUser(viewer.user().id(), List.of(() -> "OIDC_USER"),
                OidcIdToken.withTokenValue("token").subject("sub").build(), null);
        MockHttpServletResponse response = new MockHttpServletResponse();

        googleLoginSuccessHandler.onAuthenticationSuccess(new MockHttpServletRequest(), response,
                new OAuth2AuthenticationToken(principal, principal.getAuthorities(), "google"));

        assertThat(response.getRedirectedUrl()).isEqualTo("http://localhost:5173");
        assertThat(response.getCookie(REFRESH)).isNotNull();
        mockMvc.perform(get("/api/v1/me").cookie(response.getCookie(ACCESS)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(viewer.user().email()));
    }

    @Test
    void googleLogin_redirectsToGoogle() throws Exception {
        mockMvc.perform(get("/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", startsWith("https://accounts.google.com/")));
    }

    @Test
    void me_withoutLogin_isNoContent() throws Exception {
        mockMvc.perform(get("/api/v1/me")).andExpect(status().isNoContent());
    }

    // csrf() in other tests permanently swaps the token repository of the shared filter chain,
    // so the real cookie repository is only observable in a fresh context.
    @Test
    @DirtiesContext(methodMode = DirtiesContext.MethodMode.BEFORE_METHOD)
    void anyResponse_setsTheCsrfCookieTheSpaNeeds() throws Exception {
        mockMvc.perform(get("/api/v1/me"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().exists("XSRF-TOKEN"));
    }

    // a token that changed on every request would make parallel requests from the SPA fail
    @Test
    @DirtiesContext(methodMode = DirtiesContext.MethodMode.BEFORE_METHOD)
    void authenticatedRequest_keepsTheCsrfTokenTheClientAlreadyHas() throws Exception {
        TestViewers.Viewer viewer = TestViewers.register(userService);
        String accessToken = jwtService.generateAccessToken(userService.getSecurityUser(viewer.user().id()));

        mockMvc.perform(get("/api/v1/me")
                        .cookie(new Cookie(ACCESS, accessToken), new Cookie("XSRF-TOKEN", "existing-token")))
                .andExpect(status().isOk())
                .andExpect(cookie().doesNotExist("XSRF-TOKEN"));
    }

    @Test
    void logout_clearsBothTokenCookies() throws Exception {
        MvcResult registered = register(uniqueEmail()).andReturn();

        mockMvc.perform(post("/api/v1/auth/logout").with(csrf()).cookie(cookieOf(registered, ACCESS)))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(ACCESS, 0))
                .andExpect(cookie().maxAge(REFRESH, 0))
                .andExpect(cookie().path(REFRESH, "/api/v1/auth"));
    }

    @Test
    void logout_withoutCsrfToken_isForbidden() throws Exception {
        MvcResult registered = register(uniqueEmail()).andReturn();

        mockMvc.perform(post("/api/v1/auth/logout").cookie(cookieOf(registered, ACCESS)))
                .andExpect(status().isForbidden());
    }

    private ResultActions register(String email) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/register").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"name\":\"Viewer\",\"password\":\"%s\"}".formatted(email, PASSWORD)));
    }

    private ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }

    private ResultActions refresh(Cookie refreshCookie) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/refresh").with(csrf()).cookie(refreshCookie));
    }

    private static Cookie cookieOf(MvcResult result, String name) {
        Cookie cookie = result.getResponse().getCookie(name);
        assertThat(cookie).as("cookie %s", name).isNotNull();
        return cookie;
    }

    private static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }
}
