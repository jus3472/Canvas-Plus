package com.t33.canvas;

import com.t33.canvas.repository.PreferencesRepo;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@ActiveProfiles("test")
class CanvasApplicationTests {
	@MockitoBean
	PreferencesRepo preferencesRepo;

	@Test
	void contextLoads() {}
}
