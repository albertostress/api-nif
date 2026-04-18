import { Controller, Get, Header } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { renderTestUi } from './ui.page';

@ApiExcludeController()
@Controller('ui')
export class UiController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  index(): string {
    return renderTestUi();
  }
}
