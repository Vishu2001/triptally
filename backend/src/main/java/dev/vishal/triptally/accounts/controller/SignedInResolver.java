package dev.vishal.triptally.accounts.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.core.MethodParameter;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.accounts.service.AccountService;

/**
 * Finds out who sends a request, so no controller handles tokens. One that takes an {@code Account} is only for people who are
 * signed in (401 for the rest). One that takes an {@code Optional<Account>} is for everyone.
 */
@Component
public class SignedInResolver implements HandlerMethodArgumentResolver, WebMvcConfigurer {

    private final AccountService accounts;

    public SignedInResolver(AccountService accounts) {
        this.accounts = accounts;
    }

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(this);
    }

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.nestedIfOptional().getNestedParameterType() == Account.class;
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer view, NativeWebRequest request, WebDataBinderFactory binders) {
        Optional<Account> account = accounts.find(request.getHeader(HttpHeaders.AUTHORIZATION));
        return parameter.getParameterType() == Optional.class ? account
                : account.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in first."));
    }
}
