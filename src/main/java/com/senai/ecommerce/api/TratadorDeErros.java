package com.senai.ecommerce.api;
import com.senai.ecommerce.excecao.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import java.util.List;
@RestControllerAdvice
public class TratadorDeErros {
 record Campo(String campo,String mensagem){}
 record Erro(int status,String erro,String mensagem,String caminho,List<Campo> campos){}
 private ResponseEntity<Erro> resposta(HttpStatus s,String m,HttpServletRequest r,List<Campo> campos){return ResponseEntity.status(s).body(new Erro(s.value(),s.getReasonPhrase(),m,r.getRequestURI(),campos));}
 @ExceptionHandler(RegistroNaoEncontradoException.class) public ResponseEntity<Erro> inexistente(Exception e,HttpServletRequest r){return resposta(HttpStatus.NOT_FOUND,"Registro não encontrado",r,List.of());}
 @ExceptionHandler(ECommerceException.class) public ResponseEntity<Erro> conflito(Exception e,HttpServletRequest r){return resposta(HttpStatus.CONFLICT,"Operação incompatível com o estado atual",r,List.of());}
 @ExceptionHandler({IllegalArgumentException.class,HttpMessageNotReadableException.class}) public ResponseEntity<Erro> invalido(Exception e,HttpServletRequest r){return resposta(HttpStatus.BAD_REQUEST,"Dados inválidos",r,List.of());}
 @ExceptionHandler(MethodArgumentNotValidException.class) public ResponseEntity<Erro> campos(MethodArgumentNotValidException e,HttpServletRequest r){return resposta(HttpStatus.BAD_REQUEST,"Revise os campos",r,e.getFieldErrors().stream().map(f->new Campo(f.getField(),f.getDefaultMessage())).toList());}
}