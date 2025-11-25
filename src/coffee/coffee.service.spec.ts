import { Test, TestingModule } from '@nestjs/testing';
import { CoffeeService } from './coffee.service';
import { Repository } from 'typeorm';
import { Coffee } from './entities/coffee.entity';
import { Theme } from './entities/theme.entity';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('CoffeesService', () => {
  let service: CoffeeService;
  let repository: Repository<Coffee>;

  const mockCoffeeRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockThemeRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoffeeService,
        {
          provide: getRepositoryToken(Coffee),
          useValue: mockCoffeeRepository,
        },
        {
          provide: getRepositoryToken(Theme),
          useValue: mockThemeRepository,
        },
      ],
    }).compile();

    service = module.get<CoffeeService>(CoffeeService);
    repository = module.get<Repository<Coffee>>(getRepositoryToken(Coffee));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(repository).toBeDefined();
  });

  it('findAllThemes should return all themes (ignores user)', async () => {
    const expected = [
      { id: 1, name: 'Chocolaty', slug: 'chocolaty' },
      { id: 2, name: 'Fruity', slug: 'fruity' },
    ];

    // ensure mock returns ordered themes
    mockThemeRepository.find.mockResolvedValue(expected);

    const themes = await service.findAllThemes('some-user-id');

    expect(mockThemeRepository.find).toHaveBeenCalledWith({
      order: { name: 'ASC' },
    });

    expect(themes).toEqual(expected);
  });
});
