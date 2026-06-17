from datetime import timedelta
from urllib.parse import urlencode

from django.utils import timezone


# Mapeamento: dia_compras (0=segunda a 6=domingo) → código BYDAY do Google Calendar
DIAS_RRULE = {
    0: 'MO',
    1: 'TU',
    2: 'WE',
    3: 'TH',
    4: 'FR',
    5: 'SA',
    6: 'SU',
}

GOOGLE_CALENDAR_BASE_URL = 'https://calendar.google.com/calendar/render'


def _proxima_ocorrencia(dia_semana):
    """
    Calcula a próxima ocorrência de um dia da semana (0=segunda a 6=domingo).
    Se hoje já for o dia informado, retorna a próxima semana.
    """
    hoje = timezone.now().date()
    dias_ate = (dia_semana - hoje.weekday()) % 7
    if dias_ate == 0:
        dias_ate = 7
    return hoje + timedelta(days=dias_ate)


def _formatar_datas(data, hora_inicio, hora_fim):
    """
    Formata o par de datas no padrão do Google Calendar: YYYYMMDDTHHMMSS/YYYYMMDDTHHMMSS.

    Sem sufixo 'Z' para que o Google Calendar interprete os horários
    no fuso local do usuário (configuração do próprio Google Calendar dele).
    """
    inicio = f"{data.strftime('%Y%m%d')}T{hora_inicio}00"
    fim = f"{data.strftime('%Y%m%d')}T{hora_fim}00"
    return f"{inicio}/{fim}"


def _montar_link(titulo, descricao, data, hora_inicio, hora_fim, dia_rrule):
    """Monta o link completo do Google Calendar com os parâmetros codificados."""
    params = {
        'action': 'TEMPLATE',
        'text': titulo,
        'details': descricao,
        'dates': _formatar_datas(data, hora_inicio, hora_fim),
        'recur': f'RRULE:FREQ=WEEKLY;BYDAY={dia_rrule}',
    }
    return f"{GOOGLE_CALENDAR_BASE_URL}?{urlencode(params)}"


def gerar_links_google_calendar(dia_compras):
    """
    Gera dois links do Google Calendar para lembretes de compras.

    Args:
        dia_compras: int de 0 (segunda) a 6 (domingo).

    Returns:
        dict com as chaves 'atualizar_alere' e 'cadastrar_compras',
        cada uma contendo o link do Google Calendar.
    """
    dia_anterior = (dia_compras - 1) % 7

    data_compras = _proxima_ocorrencia(dia_compras)
    data_atualizacao = _proxima_ocorrencia(dia_anterior)

    link_atualizar = _montar_link(
        titulo='Atualizar o Alere',
        descricao='Revise os alimentos em casa antes das compras',
        data=data_atualizacao,
        hora_inicio='1900',
        hora_fim='1930',
        dia_rrule=DIAS_RRULE[dia_anterior],
    )

    link_cadastrar = _montar_link(
        titulo='Cadastrar Compras',
        descricao='Cadastre os novos produtos no Alere',
        data=data_compras,
        hora_inicio='1100',
        hora_fim='1130',
        dia_rrule=DIAS_RRULE[dia_compras],
    )

    return {
        'atualizar_alere': link_atualizar,
        'cadastrar_compras': link_cadastrar,
    }