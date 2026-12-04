package tn.esprit.uniride.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.loadbalancer.annotation.LoadBalancerClient;
import tn.esprit.uniride.gateway.config.UserLoadBalancerConfig;

@SpringBootApplication
@EnableDiscoveryClient
// Random load balancing ONLY for user-service (all others keep the default Round Robin)
@LoadBalancerClient(name = "user-service", configuration = UserLoadBalancerConfig.class)
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
