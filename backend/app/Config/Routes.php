<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Home::index');
$routes->options('api/(:any)', static fn () => service('response')->setStatusCode(204));

$routes->group('api', ['namespace' => 'App\Controllers\Api'], static function ($routes): void {
    $routes->post('auth/login', 'AuthController::login');
    $routes->post('auth/refresh', 'AuthController::refresh');

    $routes->group('', ['filter' => 'auth'], static function ($routes): void {
        $routes->get('auth/me', 'AuthController::me');
        $routes->post('auth/logout', 'AuthController::logout');
        $routes->get('dashboard/summary', 'DashboardController::summary');

        $routes->get('leads', 'LeadController::index');
        $routes->post('leads', 'LeadController::create');
        $routes->get('leads/(:num)', 'LeadController::show/$1');
        $routes->put('leads/(:num)', 'LeadController::update/$1');
        $routes->patch('leads/(:num)', 'LeadController::update/$1');
        $routes->delete('leads/(:num)', 'LeadController::delete/$1');
        $routes->get('leads/(:num)/updates', 'LeadUpdateController::index/$1');
        $routes->post('leads/(:num)/updates', 'LeadUpdateController::create/$1');
        $routes->post('leads/import', 'LeadImportExportController::import', ['filter' => 'admin']);
        $routes->get('leads/export', 'LeadImportExportController::export', ['filter' => 'admin']);

        $routes->get('statuses', 'StatusController::index');
        $routes->post('statuses', 'StatusController::create', ['filter' => 'admin']);
        $routes->put('statuses/(:num)', 'StatusController::update/$1', ['filter' => 'admin']);
        $routes->patch('statuses/(:num)', 'StatusController::update/$1', ['filter' => 'admin']);
        $routes->patch('statuses/(:num)/activation', 'StatusController::activation/$1', ['filter' => 'admin']);

        $routes->get('users', 'UserController::index', ['filter' => 'admin']);
        $routes->post('users', 'UserController::create', ['filter' => 'admin']);
        $routes->get('users/(:num)', 'UserController::show/$1', ['filter' => 'admin']);
        $routes->put('users/(:num)', 'UserController::update/$1', ['filter' => 'admin']);
        $routes->patch('users/(:num)', 'UserController::update/$1', ['filter' => 'admin']);
        $routes->patch('users/(:num)/activation', 'UserController::activation/$1', ['filter' => 'admin']);
    });
});
