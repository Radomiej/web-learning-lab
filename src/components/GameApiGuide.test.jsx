import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import GameApiGuide from './GameApiGuide.jsx';
import GameDevTerms from './GameDevTerms.jsx';
import PlaygroundTools from './PlaygroundTools.jsx';

test('opens the shooter from Playground, preserves the step and shows the actual JavaScript rules',()=>{
  render(<><GameApiGuide/><PlaygroundTools/></>);
  const open=()=>fireEvent.click(screen.getByRole('button',{name:'Jak zrobić strzelankę?'}));
  open();
  fireEvent.click(screen.getByRole('button',{name:'5. Decyzja AI'}));
  expect(document.querySelector('.arena-guide pre').textContent).toContain('.then(GameLab.BrainAction.ESCAPE)');
  for(const [value,result] of [[0,'ESCAPE'],[90,'ESCAPE'],[91,'STOP'],[150,'STOP'],[151,'CHASE']]){
    fireEvent.change(screen.getByRole('slider'),{target:{value}});
    expect(document.querySelector('.arena-demo output')).toHaveTextContent(result);
  }
  fireEvent.click(screen.getByRole('button',{name:'Zamknij dokumentację'}));
  open();
  expect(screen.getByRole('button',{name:'5. Decyzja AI'})).toHaveAttribute('aria-current','step');
});

test('shows UI examples with real screenshots and separate panel, label and popup APIs',()=>{
 render(<GameApiGuide/>);fireEvent.click(screen.getByRole('button',{name:'Dokumentacja GameLab'}));fireEvent.click(screen.getByRole('button',{name:'Cookbooki'}));fireEvent.click(screen.getByRole('button',{name:'UI i przykłady'}));
 expect(screen.getByRole('heading',{name:'UI: panele, przyciski i napisy'})).toBeInTheDocument();expect(screen.getAllByRole('img')).toHaveLength(4);expect(screen.getByText(/Shift\+Escape oddaje fokus stronie/)).toBeInTheDocument();
});

test('opens a modal and restores the trigger focus after Escape', () => {
  render(<GameApiGuide />);
  const trigger = screen.getByRole('button', { name: 'Dokumentacja GameLab' });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog', { name: 'Dokumentacja GameLab' });
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test('opens the GameLab quick-start and browsable API reference', () => {
  render(<GameApiGuide />);
  fireEvent.click(screen.getByText('Dokumentacja GameLab'));
  expect(screen.getByText(/Rozszerz/)).toBeInTheDocument();
  expect([...document.querySelectorAll('pre')].some(pre => pre.textContent.includes('GameLab.run(MyGame)'))).toBe(true);

  fireEvent.click(screen.getByRole('button',{name:'API',exact:true}));fireEvent.click(screen.getByRole('button', { name: 'API silnika' }));
  expect(screen.getByLabelText('Wyszukaj klasę lub metodę')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Wyszukaj klasę lub metodę'), { target: { value: 'onTrigger' } });
  expect(screen.getByText(/onTrigger\(\.\.\.\)/)).toBeInTheDocument();
  expect(screen.getByText(/kontakt z obszarem collidera z isTrigger/)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Wyszukaj klasę lub metodę'), { target: { value: 'brakTakiejMetody' } });
  expect(screen.getByText('Nie znaleziono pasującej klasy ani metody.')).toBeInTheDocument();
});

test('lists component types grouped by role', () => {
  render(<GameApiGuide />);
  fireEvent.click(screen.getByText('Dokumentacja GameLab'));
  fireEvent.click(screen.getByRole('button', { name: 'Komponenty' }));
  for (const label of ['Wygląd i tekst', 'Ruch postaci', 'Kolizje i pociski', 'AI przeciwników', 'Interfejs (UI)', 'Wejście']) {
    expect(screen.getByRole('heading', { name: label })).toBeInTheDocument();
  }
  expect(screen.getByText(/new Collider2D\(width\?, height\?\)/)).toBeInTheDocument();
  expect(screen.getByText(/Bez addComponent:/)).toBeInTheDocument();
});

test('explains fetching components and shows usage examples on demand', () => {
  render(<GameApiGuide />);
  fireEvent.click(screen.getByText('Dokumentacja GameLab'));
  fireEvent.click(screen.getByRole('button', { name: 'Komponenty' }));
  expect(screen.getByText(/this\.requireComponent\(GameLab\.X\)/)).toBeInTheDocument();
  expect(screen.getByText(/this\.game\.find/)).toBeInTheDocument();
  const toggles = screen.getAllByText('Pokaż użycie');
  expect(toggles.length).toBeGreaterThan(20);
  fireEvent.click(toggles[0]);
  expect([...document.querySelectorAll('details pre')].some(pre => pre.textContent.includes('addComponent(new GameLab.Sprite'))).toBe(true);
});

test('shows the asset catalog with names, keys and sprite previews', async () => {
  render(<GameApiGuide />);
  fireEvent.click(screen.getByText('Dokumentacja GameLab'));
  fireEvent.click(screen.getByRole('button', { name: 'Assety' }));
  for (const label of ['Postacie i przeciwnicy', 'Walka', 'Świat i przedmioty', 'Kafelki terenu', 'Interfejs']) {
    expect(screen.getByRole('heading', { name: new RegExp(label) })).toBeInTheDocument();
  }
  const card = screen.getByRole('button', { name: 'slime — kopiuj GameLab.Assets.SLIME' });
  expect(card.querySelector('img')).toHaveAttribute('src', expect.stringContaining('survival-characters.png'));
  expect(screen.getByText('SLIME')).toBeInTheDocument();
  expect(screen.getByText('"slime"')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Znajdź grafikę'), { target: { value: 'slime' } });
  expect(screen.getAllByRole('button', { name: /kopiuj GameLab\.Assets\./ })).toHaveLength(4);
  fireEvent.change(screen.getByLabelText('Znajdź grafikę'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'slime — kopiuj GameLab.Assets.SLIME' }));
  expect(await screen.findByText('✓ Skopiowano')).toBeInTheDocument();
});

test('opens the GameObject entry from a highlighted term and restores focus on close', async () => {
  render(
    <div>
      <GameApiGuide />
      <GameDevTerms text="GameObject i EnemyAI" />
    </div>,
  );
  const trigger = screen.getByRole('button', { name: 'Dokumentacja: GameObject' });
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByLabelText('Wyszukaj klasę lub metodę')).toHaveValue('GameObject');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Zamknij dokumentację' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
});

test('highlights identifiers without splitting Polish words', () => {
  const { container } = render(<GameDevTerms text="Sprite i zniszczenie obiektu" />);
  const button = screen.getByRole('button', { name: 'Dokumentacja: Sprite' });
  expect(button).toHaveClass('pilot-term', 'pilot-term--docs');
  expect(container.textContent).toBe('Sprite i zniszczenie obiektu');
});


it('opens game genre guides from documentation and returns to API', () => {
  render(<GameApiGuide />);
  fireEvent.click(screen.getByRole('button', { name: 'Dokumentacja GameLab' }));
  fireEvent.click(screen.getByRole('button',{name:'Cookbooki'}));fireEvent.click(screen.getByRole('button', { name: 'Jak tworzyć gry' }));
  for (const title of ['Platformówka', 'Action RPG', 'Survival arena', 'Point and click']) {
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  }
  expect(document.querySelector('pre').textContent).toContain('Collider2D');
  fireEvent.click(screen.getByRole('button',{name:'API',exact:true}));fireEvent.click(screen.getByRole('button', { name: 'API silnika' }));
  expect(screen.queryByRole('heading', { name: 'Point and click' })).not.toBeInTheDocument();
});

test('motion and animation tabs keep valid navigation attributes',()=>{
 render(<GameApiGuide/>);fireEvent.click(screen.getByRole('button',{name:'Dokumentacja GameLab'}));
 fireEvent.click(screen.getByRole('button',{name:'Cookbooki'}));fireEvent.click(screen.getByRole('button',{name:'Ruch i sekwencje'}));
 expect(screen.getByRole('button',{name:'Ruch i sekwencje'})).toHaveAttribute('aria-current','page');
 expect(screen.queryByRole('button',{name:'Animacje'})).not.toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Assety',exact:true}));
 expect(screen.getByRole('button',{name:'Animacje'}).className).not.toContain('object Object');
 fireEvent.click(screen.getByRole('button',{name:'Animacje'}));
 expect(screen.getByRole('heading',{name:'Animacje: sekwencje tekstur i płynny ruch'})).toBeInTheDocument();
});

test('groups documentation into API, assets and cookbooks with working recipes',()=>{
 render(<GameApiGuide/>);fireEvent.click(screen.getByRole('button',{name:'Dokumentacja GameLab'}));
 const groups=screen.getByRole('navigation',{name:'Kategorie dokumentacji'});expect(groups.querySelectorAll('button')).toHaveLength(3);
 fireEvent.click(screen.getByRole('button',{name:'Cookbooki',exact:true}));expect(screen.queryByRole('button',{name:'Animacje'})).not.toBeInTheDocument();
 expect(screen.getByRole('heading',{name:'Skille i efekty krok po kroku'})).toBeInTheDocument();fireEvent.click(screen.getByText('Chain lightning — błyskawica między celami',{exact:true}));
 expect(document.querySelector('details[open] pre').textContent).toContain('Lightning2D');
 fireEvent.click(screen.getByRole('button',{name:'Assety',exact:true}));expect(screen.getByRole('button',{name:'Animacje'})).toBeInTheDocument();expect(screen.queryByRole('button',{name:'Skille i efekty'})).not.toBeInTheDocument();
});
